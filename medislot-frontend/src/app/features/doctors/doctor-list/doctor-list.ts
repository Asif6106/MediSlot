import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DoctorsService } from '../../../core/services/doctors.service';
import { Doctor } from '../../../core/services/api.models';

@Component({
  imports: [RouterLink],
  selector: 'app-doctor-list',
  styleUrl: './doctor-list.css',
  templateUrl: './doctor-list.html',
})
export class DoctorList implements OnInit {
  items = signal<Doctor[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');
  constructor(private doctors: DoctorsService) {}
  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading.set(true);
    this.doctors.getAll().subscribe({
      next: (response) => this.items.set(response.data),
      error: (error) => this.error.set(error.error?.message || 'Unable to load doctors'),
      complete: () => this.loading.set(false)
    });
  }
  deleteItem(item: Doctor): void {
    if (!confirm(`Delete Dr. ${item.name}?`)) return;
    this.doctors.delete(item.id).subscribe({
      next: () => { this.success.set('Doctor deleted.'); this.load(); },
      error: (error) => this.error.set(error.error?.message || 'Unable to delete doctor')
    });
  }
}
