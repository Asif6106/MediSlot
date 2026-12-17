import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { AvailabilityService } from '../../../core/services/availability.service';
import { Availability } from '../../../core/services/api.models';
import { DashboardService } from '../../../core/services/dashboard.service';

@Component({
  imports: [RouterLink],
  selector: 'app-availability-list',
  styleUrl: './availability-list.css',
  templateUrl: './availability-list.html',
})
export class AvailabilityList implements OnInit {
  items = signal<Availability[]>([]);
  loading = signal(true);
  error = signal('');
  constructor(private availability: AvailabilityService, readonly auth: Auth, private dashboard: DashboardService) {}
  ngOnInit(): void { this.load(); }
  load(): void {
    if (this.auth.currentUser()?.role === 'Doctor') {
      this.dashboard.getStatistics().subscribe({
        next: (response) => this.filterAvailability(response.data.doctorId),
        error: (error) => this.error.set(error.error?.message || 'Unable to load availability')
      });
      return;
    }
    this.availability.getAll().subscribe({
      next: (response) => this.items.set(response.data),
      error: (error) => this.error.set(error.error?.message || 'Unable to load availability'),
      complete: () => this.loading.set(false)
    });
  }
  private filterAvailability(doctorId: number | undefined): void {
    this.availability.getAll(doctorId ? { doctorId } : {}).subscribe({
      next: (response) => this.items.set(response.data),
      error: (error) => this.error.set(error.error?.message || 'Unable to load availability'),
      complete: () => this.loading.set(false)
    });
  }
  normalizeAvailableDate(value: string): string {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(date);
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
  deleteItem(item: Availability): void {
    if (!confirm('Delete this availability slot?')) return;
    this.availability.delete(item.id).subscribe({
      next: () => this.load(),
      error: (error) => this.error.set(error.error?.message || 'Unable to delete availability')
    });
  }
}
