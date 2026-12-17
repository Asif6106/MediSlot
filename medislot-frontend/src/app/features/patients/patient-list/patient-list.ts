import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { PatientsService } from '../../../core/services/patients.service';
import { Patient } from '../../../core/services/api.models';

@Component({
  imports: [RouterLink],
  selector: 'app-patient-list',
  styleUrl: './patient-list.css',
  templateUrl: './patient-list.html',
})
export class PatientList implements OnInit {
  items = signal<Patient[]>([]);
  loading = signal(true);
  error = signal('');
  constructor(private patients: PatientsService, readonly auth: Auth) {}
  ngOnInit(): void { this.load(); }
  load(): void {
    this.patients.getAll().subscribe({
      next: (response) => this.items.set(response.data),
      error: (error) => this.error.set(error.error?.message || 'Unable to load patients'),
      complete: () => this.loading.set(false)
    });
  }
  deleteItem(item: Patient): void {
    if (this.auth.currentUser()?.role !== 'Administrator') return;
    if (!confirm(`Delete ${item.name}?`)) return;
    this.patients.delete(item.id).subscribe({
      next: () => this.load(),
      error: (error) => this.error.set(error.error?.message || 'Unable to delete patient')
    });
  }
}
