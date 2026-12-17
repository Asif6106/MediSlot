export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface Doctor {
  id: number;
  name: string;
  specializationId: number;
  specialization: string;
  createdAt?: string;
  email?: string;
}

export interface Patient {
  id: number;
  name: string;
  contact: string;
  userId?: number | null;
  createdAt?: string;
}

export interface Specialization {
  id: number;
  name: string;
  createdAt?: string;
}

export interface Availability {
  id: number;
  doctorId: number;
  doctorName: string;
  availableDate: string;
  startTime: string;
  endTime: string;
  createdAt?: string;
}

export interface Appointment {
  id: number;
  doctorId: number;
  doctorName: string;
  patientId: number;
  patientName: string;
  specialization: string;
  startTime: string;
  endTime: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardStatistics {
  totalDoctors?: number;
  totalPatients?: number;
  todayAppointments?: number;
  pendingAppointments?: number;
  completedAppointments?: number;
  totalAppointments?: number;
  doctorId?: number;
  doctorName?: string;
  patientId?: number;
  patientName?: string;
  specialization?: string;
  contact?: string;
}
