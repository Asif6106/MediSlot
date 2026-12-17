import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DashboardService } from '../../../core/services/dashboard.service';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { Appointment, DashboardStatistics } from '../../../core/services/api.models';

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-patient-dashboard',
  styleUrl: './patient-dashboard.css',
  templateUrl: './patient-dashboard.html',
})
export class PatientDashboard implements OnInit {
  statistics = signal<DashboardStatistics | null>(null);
  appointments = signal<Appointment[]>([]);
  allAppointments = signal<Appointment[]>([]);
  loading = signal(true);
  constructor(private dashboard: DashboardService, private appointmentsService: AppointmentsService) {}
  ngOnInit(): void {
    this.dashboard.getStatistics().subscribe({ next: (response) => this.statistics.set(response.data) });
    this.appointmentsService.getAll().subscribe({
      next: (response) => {
        this.allAppointments.set(response.data);
        this.appointments.set(response.data
          .filter((item) => item.status === 'Pending' || item.status === 'Confirmed')
          .slice(0, 5));
      },
      complete: () => this.loading.set(false)
    });
  }
}
