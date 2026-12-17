import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DashboardService } from '../../../core/services/dashboard.service';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { Appointment, DashboardStatistics } from '../../../core/services/api.models';

@Component({
  imports: [DatePipe],
  selector: 'app-doctor-dashboard',
  styleUrl: './doctor-dashboard.css',
  templateUrl: './doctor-dashboard.html',
})
export class DoctorDashboard implements OnInit {
  statistics = signal<DashboardStatistics | null>(null);
  appointments = signal<Appointment[]>([]);
  loading = signal(true);
  error = signal('');
  constructor(private dashboard: DashboardService, private appointmentsService: AppointmentsService) {}
  ngOnInit(): void {
    this.dashboard.getStatistics().subscribe({
      next: (response) => this.statistics.set(response.data),
      error: (error) => this.error.set(error.error?.message || 'Unable to load dashboard')
    });
    this.appointmentsService.getAll().subscribe({
      next: (response) => this.appointments.set(response.data.filter((item) => this.isToday(item.startTime))),
      error: (error) => this.error.set(error.error?.message || 'Unable to load appointments'),
      complete: () => this.loading.set(false)
    });
  }
  private isToday(value: string): boolean {
    const date = new Date(value);
    const today = new Date();
    return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth() && date.getDate() === today.getDate();
  }
}
