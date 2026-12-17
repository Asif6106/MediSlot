import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DashboardService } from '../../../core/services/dashboard.service';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { Appointment, DashboardStatistics } from '../../../core/services/api.models';

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-admin-dashboard',
  styleUrl: './admin-dashboard.css',
  templateUrl: './admin-dashboard.html',
})
export class AdminDashboard implements OnInit {
  statistics = signal<DashboardStatistics | null>(null);
  appointments = signal<Appointment[]>([]);
  loading = signal(true);
  error = signal('');

  constructor(private dashboard: DashboardService, private appointmentsService: AppointmentsService) {}

  ngOnInit(): void {
    this.dashboard.getStatistics().subscribe({
      next: (response) => this.statistics.set(response.data),
      error: (error) => this.error.set(error.error?.message || 'Unable to load dashboard.')
    });
    this.appointmentsService.getAll().subscribe({
      next: (response) => this.appointments.set(response.data.slice(0, 5)),
      error: (error) => this.error.set(error.error?.message || 'Unable to load appointments'),
      complete: () => this.loading.set(false)
    });
  }
}
