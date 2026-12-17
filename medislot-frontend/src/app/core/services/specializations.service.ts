import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Specialization } from './api.models';

@Injectable({ providedIn: 'root' })
export class SpecializationsService {
  private readonly baseUrl = 'http://localhost:3000/api/specializations';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<Specialization[]>> {
    return this.http.get<ApiResponse<Specialization[]>>(this.baseUrl);
  }

  getById(id: number): Observable<ApiResponse<Specialization>> {
    return this.http.get<ApiResponse<Specialization>>(`${this.baseUrl}/${id}`);
  }

  create(body: { name: string }): Observable<ApiResponse<Specialization>> {
    return this.http.post<ApiResponse<Specialization>>(this.baseUrl, body);
  }

  update(id: number, body: { name: string }): Observable<ApiResponse<Specialization>> {
    return this.http.put<ApiResponse<Specialization>>(`${this.baseUrl}/${id}`, body);
  }

  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`);
  }
}
