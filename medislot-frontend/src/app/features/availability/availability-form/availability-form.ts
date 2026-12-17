import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { AvailabilityService } from '../../../core/services/availability.service';
import { DoctorsService } from '../../../core/services/doctors.service';
import { Doctor } from '../../../core/services/api.models';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-availability-form',
  styleUrl: './availability-form.css',
  templateUrl: './availability-form.html',
})
export class AvailabilityForm {
  form;
  doctors = signal<Doctor[]>([]);
  isEdit = signal(false);
  isLoading = signal(false);
  error = signal('');
  private id: number | null = null;
  constructor(private fb: FormBuilder, private availability: AvailabilityService, private doctorsService: DoctorsService, private route: ActivatedRoute, private router: Router, readonly auth: Auth) {
    this.form = this.fb.group({
      doctorId: ['', Validators.required],
      availableDate: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required]
    });
    if (auth.currentUser()?.role === 'Administrator') {
      this.doctorsService.getAll().subscribe({ next: (response) => this.doctors.set(response.data) });
    } else {
      this.form.controls.doctorId.disable();
    }
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = Number(id);
      this.isEdit.set(true);
      this.availability.getAll().subscribe({ next: (response) => {
        const item = response.data.find((value) => value.id === this.id);
        if (item) this.form.patchValue({ doctorId: String(item.doctorId), availableDate: this.normalizeAvailableDate(item.availableDate), startTime: item.startTime, endTime: item.endTime });
      }});
    }
  }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.isLoading.set(true);
    const value = this.form.getRawValue();
    const body = { doctorId: value.doctorId ? Number(value.doctorId) : undefined, availableDate: value.availableDate!, startTime: value.startTime!, endTime: value.endTime! };
    const request = this.id ? this.availability.update(this.id, body) : this.availability.create(body as { doctorId: number; availableDate: string; startTime: string; endTime: string });
    request.subscribe({
      next: () => void this.router.navigate([`/${this.roleSegment}/availability`]),
      error: (error) => { this.error.set(error.error?.message || 'Unable to save availability'); this.isLoading.set(false); }
    });
  }
  private get roleSegment(): string {
    return this.router.url.split('/')[1] === 'admin' ? 'admin' : 'doctor';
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
