import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Appointment } from './api.models';

@Injectable({ providedIn: 'root' })
export class AppointmentsService {
  private readonly baseUrl = 'http://localhost:3000/api/appointments';

  constructor(private http: HttpClient) {}

  getAll(filters: { status?: string; doctorId?: number; patientId?: number; date?: string } = {}): Observable<ApiResponse<Appointment[]>> {
    let params = new HttpParams();
    if (filters.status) params = params.set('status', filters.status);
    if (filters.doctorId) params = params.set('doctorId', filters.doctorId);
    if (filters.patientId) params = params.set('patientId', filters.patientId);
    if (filters.date) params = params.set('date', filters.date);
    return this.http.get<ApiResponse<Appointment[]>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<ApiResponse<Appointment>> {
    return this.http.get<ApiResponse<Appointment>>(`${this.baseUrl}/${id}`);
  }

  book(body: { doctorId: number; patientId?: number; startTime: string; endTime: string }): Observable<ApiResponse<Appointment>> {
    return this.http.post<ApiResponse<Appointment>>(this.baseUrl, body);
  }

  reschedule(id: number, body: { startTime: string; endTime: string }): Observable<ApiResponse<Appointment>> {
    return this.http.patch<ApiResponse<Appointment>>(`${this.baseUrl}/${id}/reschedule`, body);
  }

  cancel(id: number): Observable<ApiResponse<Appointment>> {
    return this.http.patch<ApiResponse<Appointment>>(`${this.baseUrl}/${id}/cancel`, {});
  }

  complete(id: number): Observable<ApiResponse<Appointment>> {
    return this.http.patch<ApiResponse<Appointment>>(`${this.baseUrl}/${id}/complete`, {});
  }
}
