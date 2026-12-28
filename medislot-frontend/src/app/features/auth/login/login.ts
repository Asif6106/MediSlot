
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Auth } from '../../../core/services/auth';
import { Router } from '@angular/router';
import { email } from '@angular/forms/signals';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private fb = inject(FormBuilder);
  successMessage = signal('');
  errorMessage = signal('');
  isLoading = signal(false);


  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });;

  constructor(
    private auth: Auth,
    private router: Router
  ) {
  }


  onSubmit(): void {

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }


    this.isLoading.set(true);
    this.auth.login(this.loginForm.value).subscribe({

      next: (response) => {
        this.isLoading.set(false);
        this.successMessage.set('Login successful.');
        this.errorMessage.set('')

        switch (response.data.user.role) {

          case 'Administrator':
            this.router.navigate(['/admin/dashboard']);
            break;

          case 'Doctor':
            this.router.navigate(['/doctor/dashboard']);
            break;

          case 'Patient':
            this.router.navigate(['/patient/dashboard']);
            break;

          case 'Receptionist':
            this.router.navigate(['/receptionist/dashboard']);
            break;

        }

      },

      error: (error) => {
        this.isLoading.set(false);
        this.successMessage.set('');

        this.errorMessage.set(
          error.error?.message || 'Login failed. Please try again.');

      }

    });
  }
}
