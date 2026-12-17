import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Doctor } from './api.models';

@Injectable({ providedIn: 'root' })
export class DoctorsService {
  private readonly baseUrl = 'http://localhost:3000/api/doctors';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<Doctor[]>> {
    return this.http.get<ApiResponse<Doctor[]>>(this.baseUrl);
  }

  getById(id: number): Observable<ApiResponse<Doctor>> {
    return this.http.get<ApiResponse<Doctor>>(`${this.baseUrl}/${id}`);
  }

  create(body: { name: string; email: string; password: string; specializationId: number }): Observable<ApiResponse<Doctor>> {
    return this.http.post<ApiResponse<Doctor>>(this.baseUrl, body);
  }

  update(id: number, body: { name: string; specializationId: number }): Observable<ApiResponse<Doctor>> {
    return this.http.put<ApiResponse<Doctor>>(`${this.baseUrl}/${id}`, body);
  }

  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`);
  }
}
