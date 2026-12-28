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
    { path: 'login', component: Login, title: 'Login | MediSlot' },
    {
        path: 'admin',
        component: AppLayout,
        title: 'Admin | MediSlot',
        canActivate: [authGuard, roleGuard(['Administrator'])],
        children: [
            { path: 'dashboard', component: AdminDashboard, title: 'Admin | Dashboard | MediSlot' },
            { path: 'doctors', component: DoctorList, title: 'Admin | Doctors | MediSlot' },
            { path: 'doctors/new', component: DoctorForm, title: 'Admin | Add Doctor | MediSlot' },
            { path: 'doctors/:id/edit', component: DoctorForm, title: 'Admin | Edit Doctor | MediSlot' },
            { path: 'patients', component: PatientList, title: 'Admin | Patients | MediSlot' },
            { path: 'patients/new', component: PatientForm, title: 'Admin | Add Patient | MediSlot' },
            { path: 'patients/:id/edit', component: PatientForm, title: 'Admin | Edit Patient | MediSlot' },
            { path: 'specializations', component: SpecializationList, title: 'Admin | Specializations | MediSlot' },
            { path: 'specializations/new', component: SpecializationForm, title: 'Admin | Add Specialization | MediSlot' },
            { path: 'specializations/:id/edit', component: SpecializationForm, title: 'Admin | Edit Specialization | MediSlot' },
            { path: 'availability', component: AvailabilityList, title: 'Admin | Availability | MediSlot' },
            { path: 'availability/new', component: AvailabilityForm, title: 'Admin | Add Availability | MediSlot' },
            { path: 'availability/:id/edit', component: AvailabilityForm, title: 'Admin | Edit Availability | MediSlot' },
            { path: 'appointments', component: AppointmentList, title: 'Admin | Appointments | MediSlot' },
            { path: 'appointments/book', component: AppointmentForm, title: 'Admin | Book Appointment | MediSlot' },
            { path: 'appointments/history', component: AppointmentHistory, title: 'Admin | Appointment History | MediSlot' },
            { path: 'appointments/:id', component: AppointmentDetail, title: 'Admin | Appointment Details | MediSlot' },
            { path: 'history', component: AppointmentHistory, title: 'Admin | History | MediSlot' },
            { path: 'reports', component: ReportList, title: 'Admin | Reports | MediSlot' },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    {
        path: 'doctor',
        component: AppLayout,
        title: 'Doctor | MediSlot',
        canActivate: [authGuard, roleGuard(['Doctor'])],
        children: [
            { path: 'dashboard', component: DoctorDashboard, title: 'Doctor | Dashboard | MediSlot' },
            { path: 'appointments', component: AppointmentList, title: 'Doctor | Appointments | MediSlot' },
            { path: 'appointments/:id', component: AppointmentDetail, title: 'Doctor | Appointment Details | MediSlot' },
            { path: 'availability', component: AvailabilityList, title: 'Doctor | Availability | MediSlot' },
            { path: 'availability/new', component: AvailabilityForm, title: 'Doctor | Add Availability | MediSlot' },
            { path: 'availability/:id/edit', component: AvailabilityForm, title: 'Doctor | Edit Availability | MediSlot' },
            { path: 'history', component: AppointmentHistory, title: 'Doctor | Appointment History | MediSlot' },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    {
        path: 'patient',
        component: AppLayout,
        title: 'Patient | MediSlot',
        canActivate: [authGuard, roleGuard(['Patient'])],
        children: [
            { path: 'dashboard', component: PatientDashboard, title: 'Patient | Dashboard | MediSlot' },
            { path: 'appointments/book', component: AppointmentForm, title: 'Patient | Book Appointment | MediSlot' },
            { path: 'appointments', component: AppointmentList, title: 'Patient | Appointments | MediSlot' },
            { path: 'appointments/:id', component: AppointmentDetail, title: 'Patient | Appointment Details | MediSlot' },
            { path: 'history', component: AppointmentHistory, title: 'Patient | Appointment History | MediSlot' },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    {
        path: 'receptionist',
        component: AppLayout,
        title: 'Receptionist | MediSlot',
        canActivate: [authGuard, roleGuard(['Receptionist'])],
        children: [
            { path: 'dashboard', component: ReceptionistDashboard, title: 'Receptionist | Dashboard | MediSlot' },
            { path: 'patients', component: PatientList, title: 'Receptionist | Patients | MediSlot' },
            { path: 'patients/new', component: PatientForm, title: 'Receptionist | Add Patient | MediSlot' },
            { path: 'patients/:id/edit', component: PatientForm, title: 'Receptionist | Edit Patient | MediSlot' },
            { path: 'appointments', component: AppointmentList, title: 'Receptionist | Appointments | MediSlot' },
            { path: 'appointments/book', component: AppointmentForm, title: 'Receptionist | Book Appointment | MediSlot' },
            { path: 'appointments/:id', component: AppointmentDetail, title: 'Receptionist | Appointment Details | MediSlot' },
            { path: 'availability', component: AvailabilityList, title: 'Receptionist | Availability | MediSlot' },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    { path: '**', redirectTo: 'login' }
];
