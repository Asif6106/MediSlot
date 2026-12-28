import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Auth } from '../../../core/services/auth';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { AvailabilityService } from '../../../core/services/availability.service';
import { Appointment } from '../../../core/services/api.models';

@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-appointment-detail',
  styleUrl: './appointment-detail.css',
  templateUrl: './appointment-detail.html',
})
export class AppointmentDetail {
  appointment = signal<Appointment | null>(null);
  rescheduleForm;
  isRescheduleOpen = signal(false);
  slots = signal<string[]>([]);
  error = signal('');
  success = signal('');
  isRescheduling = signal(false);
  constructor(private route: ActivatedRoute, private appointmentsService: AppointmentsService, private availabilityService: AvailabilityService, private fb: FormBuilder, readonly auth: Auth, private router: Router) {
    this.rescheduleForm = this.fb.group({ date: ['', Validators.required], startTime: ['', Validators.required] });
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.load(id);
  }
  load(id: number): void {
    this.appointmentsService.getById(id).subscribe({
      next: (response) => {
        this.appointment.set(response.data);
      },
      error: (error) => this.error.set(error.error?.message || 'Unable to load appointment')
    });
  }
  selectDate(date: string): void {
    const item = this.appointment();
    if (!item) return;

    this.slots.set([]);
    this.error.set('');
    if (!date) return;

    this.availabilityService.getAvailableSlots(item.doctorId, date).subscribe({
      next: (response) => this.slots.set(response.data),
      error: (error) => this.error.set(error.error?.message || 'Unable to load available slots')
    });
  }
  toggleReschedule(): void {
    this.isRescheduleOpen.update((isOpen) => !isOpen);
    this.error.set('');
    this.success.set('');
  }
  reschedule(): void {
    const item = this.appointment();
    if (!item || this.rescheduleForm.invalid) { this.rescheduleForm.markAllAsTouched(); return; }
    const value = this.rescheduleForm.value;
    const start = value.startTime!;
    const endDate = new Date(new Date(start).getTime() + 30 * 60 * 1000).toISOString();
    this.isRescheduling.set(true);
    this.appointmentsService.reschedule(item.id, { startTime: start, endTime: endDate }).subscribe({
      next: () => {
        this.success.set('Appointment rescheduled.');
        this.isRescheduling.set(false);
        this.isRescheduleOpen.set(false);
        this.load(item.id);
      },
      error: (error) => {
        this.error.set(error.error?.message || 'Unable to reschedule');
        this.isRescheduling.set(false);
      }
    });
  }
  cancel(): void {
    const item = this.appointment();
    if (!item || !confirm('Cancel this appointment?')) return;
    this.appointmentsService.cancel(item.id).subscribe({
      next: () => { this.success.set('Appointment cancelled.'); this.load(item.id); },
      error: (error) => this.error.set(error.error?.message || 'Unable to cancel')
    });
  }
  complete(): void {
    const item = this.appointment();
    if (!item) return;
    this.appointmentsService.complete(item.id).subscribe({
      next: () => { this.success.set('Appointment completed.'); this.load(item.id); },
      error: (error) => this.error.set(error.error?.message || 'Unable to complete')
    });
  }
}
