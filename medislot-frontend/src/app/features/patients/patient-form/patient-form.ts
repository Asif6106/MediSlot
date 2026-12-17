import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientsService } from '../../../core/services/patients.service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-patient-form',
  styleUrl: './patient-form.css',
  templateUrl: './patient-form.html',
})
export class PatientForm {
  form;
  isEdit = signal(false);
  isLoading = signal(false);
  error = signal('');
  private id: number | null = null;
  constructor(private fb: FormBuilder, private patients: PatientsService, private route: ActivatedRoute, private router: Router) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      contact: ['', Validators.required],
      userId: ['']
    });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = Number(id);
      this.isEdit.set(true);
      this.form.controls.userId.disable();
      this.patients.getById(this.id).subscribe({
        next: (response) => this.form.patchValue({ name: response.data.name, contact: response.data.contact })
      });
    }
  }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.isLoading.set(true);
    const value = this.form.getRawValue();
    const request = this.id
      ? this.patients.update(this.id, { name: value.name!, contact: value.contact! })
      : this.patients.create({ name: value.name!, contact: value.contact!, userId: value.userId ? Number(value.userId) : undefined });
    request.subscribe({
      next: () => void this.router.navigate([`/${this.routeSegment}/patients`]),
      error: (error) => { this.error.set(error.error?.message || 'Unable to save patient'); this.isLoading.set(false); }
    });
  }
  private get routeSegment(): string {
    return this.router.url.split('/')[1] || 'admin';
  }
}
