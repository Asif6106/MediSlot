
import { Component, computed } from '@angular/core';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  Router
} from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.css'
})
export class AppLayout {
  readonly navigation = computed(() => {
    const role = this.auth.currentUser()?.role;
    switch (role) {
      case 'Administrator':
        return [
          { path: 'dashboard', label: 'Dashboard' },
          { path: 'doctors', label: 'Doctors' },
          { path: 'patients', label: 'Patients' },
          { path: 'specializations', label: 'Specializations' },
          { path: 'availability', label: 'Availability' },
          { path: 'appointments', label: 'Appointments' },
          { path: 'history', label: 'History' },
          { path: 'reports', label: 'Reports' }
        ];
      case 'Doctor':
        return [
          { path: 'dashboard', label: 'Dashboard' },
          { path: 'appointments', label: 'My Appointments' },
          { path: 'availability', label: 'My Availability' },
          { path: 'history', label: 'History' }
        ];
      case 'Patient':
        return [
          { path: 'dashboard', label: 'Dashboard' },
          { path: 'appointments/book', label: 'Book Appointment' },
          { path: 'appointments', label: 'My Appointments' },
          { path: 'history', label: 'History' }
        ];
      case 'Receptionist':
        return [
          { path: 'dashboard', label: 'Dashboard' },
          { path: 'patients', label: 'Patients' },
          { path: 'appointments', label: 'Appointments' },
          { path: 'availability', label: 'Availability' }
        ];
      default:
        return [];
    }
  });

  constructor(readonly auth: Auth, private router: Router) { }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
