import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DoctorsService } from '../../../core/services/doctors.service';
import { SpecializationsService } from '../../../core/services/specializations.service';
import { Specialization } from '../../../core/services/api.models';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-doctor-form',
  styleUrl: './doctor-form.css',
  templateUrl: './doctor-form.html',
})
export class DoctorForm {
  form;
  specializations = signal<Specialization[]>([]);
  isEdit = signal(false);
  isLoading = signal(false);
  error = signal('');
  private id: number | null = null;
  constructor(private fb: FormBuilder, private doctors: DoctorsService, private specializationsService: SpecializationsService, private route: ActivatedRoute, private router: Router) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.minLength(8)]],
      specializationId: ['', Validators.required]
    });
    this.specializationsService.getAll().subscribe({ next: (response) => this.specializations.set(response.data) });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = Number(id);
      this.isEdit.set(true);
      this.form.controls.email.disable();
      this.form.controls.password.disable();
      this.doctors.getById(this.id).subscribe({
        next: (response) => this.form.patchValue({
          name: response.data.name,
          specializationId: String(response.data.specializationId)
        })
      });
    } else {
      this.form.controls.password.addValidators([Validators.required]);
      this.form.controls.password.updateValueAndValidity();
    }
  }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.isLoading.set(true);
    const value = this.form.getRawValue();
    const request = this.id
      ? this.doctors.update(this.id, { name: value.name!, specializationId: Number(value.specializationId) })
      : this.doctors.create({ name: value.name!, email: value.email!, password: value.password!, specializationId: Number(value.specializationId) });
    request.subscribe({
      next: () => void this.router.navigate(['/admin/doctors']),
      error: (error) => { this.error.set(error.error?.message || 'Unable to save doctor'); this.isLoading.set(false); }
    });
  }
}
