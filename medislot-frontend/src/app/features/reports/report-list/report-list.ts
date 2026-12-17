import { Component, OnInit, signal } from '@angular/core';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { Appointment } from '../../../core/services/api.models';
import { DatePipe } from '@angular/common';

@Component({
  imports: [DatePipe],
  selector: 'app-report-list',
  styleUrl: './report-list.css',
  templateUrl: './report-list.html',
})
export class ReportList implements OnInit {
  appointments = signal<Appointment[]>([]);
  loading = signal(true);
  constructor(private appointmentsService: AppointmentsService) {}
  ngOnInit(): void {
    this.appointmentsService.getAll().subscribe({
      next: (response) => this.appointments.set(response.data),
      complete: () => this.loading.set(false)
    });
  }
  count(status: Appointment['status']): number {
    return this.appointments().filter((item) => item.status === status).length;
  }
}
