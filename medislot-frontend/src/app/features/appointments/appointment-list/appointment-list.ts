import { Component, OnInit, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Auth } from '../../../core/services/auth';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { Appointment } from '../../../core/services/api.models';

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-appointment-list',
  styleUrl: './appointment-list.css',
  templateUrl: './appointment-list.html',
})
export class AppointmentList implements OnInit {
  appointments = signal<Appointment[]>([]);
  statusFilter = signal('');
  dateFilter = signal('');
  loading = signal(true);
  error = signal('');
  filtered = computed(() => this.appointments().filter((item) =>
    (!this.statusFilter() || item.status === this.statusFilter()) &&
    (!this.dateFilter() || item.startTime.slice(0, 10) === this.dateFilter())
  ));
  constructor(private appointmentApi: AppointmentsService, readonly auth: Auth) {}
  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading.set(true);
    this.appointmentApi.getAll().subscribe({
      next: (response) => this.appointments.set(response.data),
      error: (error) => this.error.set(error.error?.message || 'Unable to load appointments'),
      complete: () => this.loading.set(false)
    });
  }
  setStatus(value: string): void { this.statusFilter.set(value); }
  setDate(value: string): void { this.dateFilter.set(value); }
}
