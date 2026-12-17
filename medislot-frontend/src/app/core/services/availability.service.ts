import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Availability } from './api.models';

@Injectable({ providedIn: 'root' })
export class AvailabilityService {
  private readonly baseUrl = 'http://localhost:3000/api/availability';

  constructor(private http: HttpClient) {}

  getAll(filters: { doctorId?: number; date?: string } = {}): Observable<ApiResponse<Availability[]>> {
    let params = new HttpParams();
    if (filters.doctorId) params = params.set('doctorId', filters.doctorId);
    if (filters.date) params = params.set('date', filters.date);
    return this.http.get<ApiResponse<Availability[]>>(this.baseUrl, { params });
  }

  getAvailableSlots(doctorId: number, date: string): Observable<ApiResponse<string[]>> {
    const params = new HttpParams().set('doctorId', doctorId).set('date', date);
    return this.http.get<ApiResponse<string[]>>(`${this.baseUrl}/slots`, { params });
  }

  create(body: { doctorId: number; availableDate: string; startTime: string; endTime: string }): Observable<ApiResponse<Availability>> {
    return this.http.post<ApiResponse<Availability>>(this.baseUrl, body);
  }

  update(id: number, body: { doctorId?: number; availableDate: string; startTime: string; endTime: string }): Observable<ApiResponse<Availability>> {
    return this.http.put<ApiResponse<Availability>>(`${this.baseUrl}/${id}`, body);
  }

  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`);
  }
}
