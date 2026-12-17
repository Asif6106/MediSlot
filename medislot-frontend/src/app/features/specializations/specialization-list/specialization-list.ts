import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpecializationsService } from '../../../core/services/specializations.service';
import { Specialization } from '../../../core/services/api.models';
import { DatePipe } from '@angular/common';

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-specialization-list',
  styleUrl: './specialization-list.css',
  templateUrl: './specialization-list.html',
})
export class SpecializationList implements OnInit {
  items = signal<Specialization[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');
  constructor(private specializations: SpecializationsService) {}
  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading.set(true);
    this.specializations.getAll().subscribe({
      next: (response) => this.items.set(response.data),
      error: (error) => this.error.set(error.error?.message || 'Unable to load specializations'),
      complete: () => this.loading.set(false)
    });
  }
  deleteItem(item: Specialization): void {
    if (!confirm(`Delete ${item.name}?`)) return;
    this.specializations.delete(item.id).subscribe({
      next: () => { this.success.set('Specialization deleted.'); this.load(); },
      error: (error) => this.error.set(error.error?.message || 'Unable to delete specialization')
    });
  }
}
