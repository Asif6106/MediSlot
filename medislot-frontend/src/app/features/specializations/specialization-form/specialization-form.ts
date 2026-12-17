
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SpecializationsService } from '../../../core/services/specializations.service';
import { signal } from '@angular/core';

@Component({
  selector: 'app-specialization-form',
  imports: [ReactiveFormsModule],
  templateUrl: './specialization-form.html',
  styleUrl: './specialization-form.css',
})
export class SpecializationForm {
  specializationForm: FormGroup;
  isEdit = signal(false);
  isLoading = signal(false);
  error = signal('');
  private id: number | null = null;

  constructor(private fb: FormBuilder, private specializations: SpecializationsService, private route: ActivatedRoute, private router: Router) {
    this.specializationForm = this.fb.group({
      name: ['', Validators.required]
    });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = Number(id);
      this.isEdit.set(true);
      this.specializations.getById(this.id).subscribe({
        next: (response) => this.specializationForm.patchValue(response.data)
      });
    }
  }

  onSubmit(): void {
    if (this.specializationForm.invalid) {
      this.specializationForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const body = { name: this.specializationForm.value.name };
    const request = this.id
      ? this.specializations.update(this.id, body)
      : this.specializations.create(body);
    request.subscribe({
      next: () => void this.router.navigate(['/admin/specializations']),
      error: (error) => { this.error.set(error.error?.message || 'Unable to save specialization'); this.isLoading.set(false); }
    });
  }
}
