
import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';
import { AppLayout } from './shared/layout/app-layout/app-layout';

import { AdminDashboard } from './features/dashboard/admin-dashboard/admin-dashboard';
import { DoctorDashboard } from './features/dashboard/doctor-dashboard/doctor-dashboard';
import { PatientDashboard } from './features/dashboard/patient-dashboard/patient-dashboard';
import { ReceptionistDashboard } from './features/dashboard/receptionist-dashboard/receptionist-dashboard';
import { authGuard, roleGuard } from './core/guards';
import { SpecializationList } from './features/specializations/specialization-list/specialization-list';
import { SpecializationForm } from './features/specializations/specialization-form/specialization-form';
import { DoctorList } from './features/doctors/doctor-list/doctor-list';
import { DoctorForm } from './features/doctors/doctor-form/doctor-form';
import { PatientList } from './features/patients/patient-list/patient-list';
import { PatientForm } from './features/patients/patient-form/patient-form';
import { AvailabilityList } from './features/availability/availability-list/availability-list';
import { AvailabilityForm } from './features/availability/availability-form/availability-form';
import { AppointmentList } from './features/appointments/appointment-list/appointment-list';
import { AppointmentForm } from './features/appointments/appointment-form/appointment-form';
import { AppointmentDetail } from './features/appointments/appointment-detail/appointment-detail';
import { AppointmentHistory } from './features/appointments/appointment-history/appointment-history';
import { ReportList } from './features/reports/report-list/report-list';

export const routes: Routes = [

    { path: '', redirectTo: 'login', pathMatch: 'full' },

    {
        path: 'login',
        component: Login,
        title: 'Login | MediSlot'
    },

    {
        path: 'admin',
        component: AppLayout, title: 'admin | MediSlot',
        canActivate: [authGuard, roleGuard(['Administrator'])],
        children: [
            { path: 'dashboard', component: AdminDashboard },
            { path: 'doctors', component: DoctorList, title: 'Doctor | MediSlot' },
            { path: 'doctors/new', component: DoctorForm },
            { path: 'doctors/:id/edit', component: DoctorForm },
            { path: 'patients', component: PatientList, title: 'Patient | MediSLot' },
            { path: 'patients/new', component: PatientForm },
            { path: 'patients/:id/edit', component: PatientForm },
            { path: 'specializations', component: SpecializationList, title: 'Specializations | MediSLot' },
            { path: 'specializations/new', component: SpecializationForm },
            { path: 'specializations/:id/edit', component: SpecializationForm },
            { path: 'availability', component: AvailabilityList },
            { path: 'availability/new', component: AvailabilityForm },
            { path: 'availability/:id/edit', component: AvailabilityForm },
            { path: 'appointments', component: AppointmentList },
            { path: 'appointments/book', component: AppointmentForm },
            { path: 'appointments/history', component: AppointmentHistory },
            { path: 'appointments/:id', component: AppointmentDetail },
            { path: 'history', component: AppointmentHistory },
            { path: 'reports', component: ReportList },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },

    {
        path: 'doctor',
        component: AppLayout, title: 'Doctor | MediSlot',
        canActivate: [authGuard, roleGuard(['Doctor'])],
        children: [
            { path: 'dashboard', component: DoctorDashboard },
            { path: 'appointments', component: AppointmentList },
            { path: 'appointments/:id', component: AppointmentDetail },
            { path: 'availability', component: AvailabilityList },
            { path: 'availability/new', component: AvailabilityForm },
            { path: 'availability/:id/edit', component: AvailabilityForm },
            { path: 'history', component: AppointmentHistory },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },

    {
        path: 'patient',
        component: AppLayout, title: 'Patient | MediSlot',
        canActivate: [authGuard, roleGuard(['Patient'])],
        children: [
            { path: 'dashboard', component: PatientDashboard },
            { path: 'appointments/book', component: AppointmentForm },
            { path: 'appointments', component: AppointmentList },
            { path: 'appointments/:id', component: AppointmentDetail },
            { path: 'history', component: AppointmentHistory },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },

    {
        path: 'receptionist',
        component: AppLayout, title: 'Patient | MediSlot',
        canActivate: [authGuard, roleGuard(['Receptionist'])],
        children: [
            { path: 'dashboard', component: ReceptionistDashboard },
            { path: 'patients', component: PatientList },
            { path: 'patients/new', component: PatientForm },
            { path: 'patients/:id/edit', component: PatientForm },
            { path: 'appointments', component: AppointmentList },
            { path: 'appointments/book', component: AppointmentForm },
            { path: 'appointments/:id', component: AppointmentDetail },
            { path: 'availability', component: AvailabilityList },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },

    {
        path: '**',
        redirectTo: 'login'
    }

];
