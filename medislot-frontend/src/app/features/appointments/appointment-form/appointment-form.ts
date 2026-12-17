import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Auth } from '../../../core/services/auth';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { AvailabilityService } from '../../../core/services/availability.service';
import { DoctorsService } from '../../../core/services/doctors.service';
import { PatientsService } from '../../../core/services/patients.service';
import { SpecializationsService } from '../../../core/services/specializations.service';
import { Availability, Doctor, Patient, Specialization } from '../../../core/services/api.models';

@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-appointment-form',
  styleUrl: './appointment-form.css',
  templateUrl: './appointment-form.html',
})
export class AppointmentForm {
  form;
  specializations = signal<Specialization[]>([]);
  doctors = signal<Doctor[]>([]);
  patients = signal<Patient[]>([]);
  availability = signal<Availability[]>([]);
  slots = signal<string[]>([]);
  error = signal('');
  success = signal('');
  isLoading = signal(false);
  constructor(private fb: FormBuilder, private appointmentsService: AppointmentsService, private availabilityService: AvailabilityService, private doctorsService: DoctorsService, private patientsService: PatientsService, private specializationsService: SpecializationsService, readonly auth: Auth, private router: Router) {
    this.form = this.fb.group({
      specializationId: ['', Validators.required],
      doctorId: ['', Validators.required],
      patientId: [''],
      date: ['', Validators.required],
      startTime: ['', Validators.required]
    });
    this.specializationsService.getAll().subscribe({ next: (response) => this.specializations.set(response.data) });
    if (auth.currentUser()?.role === 'Administrator' || auth.currentUser()?.role === 'Receptionist') {
      this.form.controls.patientId.addValidators(Validators.required);
      this.patientsService.getAll().subscribe({ next: (response) => this.patients.set(response.data) });
    }
  }
  selectSpecialization(value: string): void {
    this.doctors.set([]);
    this.form.patchValue({ doctorId: '', date: '', startTime: '' });
    this.doctorsService.getAll().subscribe({ next: (response) => this.doctors.set(response.data.filter((doctor) => doctor.specializationId === Number(value))) });
  }
  selectDoctor(value: string): void {
    this.availability.set([]);
    this.form.patchValue({ date: '', startTime: '' });
    this.slots.set([]);
    this.availabilityService.getAll({ doctorId: Number(value) }).subscribe({
      next: (response) => {
        const today = this.todayInKolkata();
        const currentMinutes = this.currentMinutesInKolkata();
        this.availability.set(response.data.filter((item) => {
          const date = this.normalizeAvailableDate(item.availableDate);
          if (date > today) return true;
          if (date < today) return false;

          const start = this.timeToMinutes(item.startTime);
          const end = this.timeToMinutes(item.endTime);
          const firstPossibleStart = currentMinutes <= start
            ? start
            : start + Math.ceil((currentMinutes - start) / 30) * 30;
          return firstPossibleStart + 30 <= end;
        }));
      }
    });
  }
  selectDate(date: string): void {
    const doctorId = Number(this.form.value.doctorId);
    this.slots.set([]);
    this.error.set('');

    if (!doctorId || !date) {
      return;
    }

    this.availabilityService.getAvailableSlots(doctorId, date).subscribe({
      next: (response) => this.slots.set(response.data),
      error: (error) => this.error.set(error.error?.message || 'Unable to load available slots')
    });
  }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.isLoading.set(true);
    const value = this.form.value;
    const start = value.startTime!;
    const end = new Date(new Date(start).getTime() + 30 * 60 * 1000).toISOString();
    this.appointmentsService.book({
      doctorId: Number(value.doctorId),
      patientId: value.patientId ? Number(value.patientId) : undefined,
      startTime: start,
      endTime: end
    }).subscribe({
      next: (response) => {
        this.success.set(response.message || 'Appointment booked successfully.');
        this.isLoading.set(false);
        const role = this.auth.currentUser()?.role;
        if (role) {
          const route = role === 'Administrator' ? 'admin' : role === 'Receptionist' ? 'receptionist' : role.toLowerCase();
          void this.router.navigate([`/${route}/appointments`]);
        }
      },
      error: (error) => { this.error.set(error.error?.message || 'Unable to book appointment'); this.isLoading.set(false); }
    });
  }
  private timeToMinutes(value: string): number { const [h, m] = value.split(':').map(Number); return h * 60 + m; }
  private todayInKolkata(): string {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
  private currentMinutesInKolkata(): number {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(new Date());
    const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
    return get('hour') * 60 + get('minute');
  }
  normalizeAvailableDate(value: string): string {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(date);
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
}
