
import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface LoginResponse {
    success: boolean;
    message: string;
    data: {
        token: string;
        user: {
            id: number;
            email: string;
            role: string;
        };
    };
}

export interface AuthUser {
  id: number;
  email: string;
  role: 'Administrator' | 'Doctor' | 'Patient' | 'Receptionist';
}

@Injectable({
    providedIn: 'root'
})
export class Auth {
    private readonly apiUrl = 'http://localhost:3000/api/auth';
    private readonly accessToken = signal<string | null>(null);
    readonly currentUser = signal<AuthUser | null>(null);
    readonly isAuthenticated = computed(() => !!this.accessToken());

    token(): string | null {
      return this.accessToken();
    }

    constructor(private http: HttpClient) { }

    login(credentials: LoginCredentials): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(
            `${this.apiUrl}/login`,
            credentials
        ).pipe(
          tap((response) => {
            this.accessToken.set(response.data.token);
            this.currentUser.set(response.data.user as AuthUser);
          })
        );
    }

    getCurrentUser(): Observable<{ success: boolean; data: AuthUser }> {
      return this.http.get<{ success: boolean; data: AuthUser }>(`${this.apiUrl}/me`);
    }

    logout(): void {
      this.accessToken.set(null);
      this.currentUser.set(null);
    }
}
