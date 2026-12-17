
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DashboardService } from '../../../core/services/dashboard.service';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { Appointment, DashboardStatistics } from '../../../core/services/api.models';

@Component({
  selector: 'app-receptionist-dashboard',
  imports: [RouterLink, DatePipe],
  templateUrl: './receptionist-dashboard.html',
  styleUrl: './receptionist-dashboard.css',
})
export class ReceptionistDashboard implements OnInit {
  statistics = signal<DashboardStatistics | null>(null);
  appointments = signal<Appointment[]>([]);
  loading = signal(true);
  constructor(private dashboard: DashboardService, private appointmentsService: AppointmentsService) {}
  ngOnInit(): void {
    this.dashboard.getStatistics().subscribe({ next: (response) => this.statistics.set(response.data) });
    this.appointmentsService.getAll().subscribe({
      next: (response) => this.appointments.set(response.data.filter((item) => this.isToday(item.startTime))),
      complete: () => this.loading.set(false)
    });
  }
  private isToday(value: string): boolean {
    const date = new Date(value);
    const today = new Date();
    return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth() && date.getDate() === today.getDate();
  }
}
