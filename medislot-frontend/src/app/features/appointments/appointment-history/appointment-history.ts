import { Component, OnInit, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { Appointment } from '../../../core/services/api.models';

@Component({
  imports: [DatePipe],
  selector: 'app-appointment-history',
  styleUrl: './appointment-history.css',
  templateUrl: './appointment-history.html',
})
export class AppointmentHistory implements OnInit {
  appointments = signal<Appointment[]>([]);
  status = signal('');
  date = signal('');
  loading = signal(true);
  filtered = computed(() => this.appointments()
    .filter((item) => ['Completed', 'Cancelled'].includes(item.status))
    .filter((item) => !this.status() || item.status === this.status())
    .filter((item) => !this.date() || item.startTime.slice(0, 10) === this.date()));
  constructor(private appointmentsService: AppointmentsService) {}
  ngOnInit(): void { this.appointmentsService.getAll().subscribe({
    next: (response) => this.appointments.set(response.data),
    complete: () => this.loading.set(false)
  });}
  setStatus(value: string): void { this.status.set(value); }
  setDate(value: string): void { this.date.set(value); }
}
