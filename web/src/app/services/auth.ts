import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

interface AuthResponse {
  token: string;
  email: string;
}

interface AuthRequest {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/auth`;

  currentUser = signal<string | null>(
    localStorage.getItem('email')
  );

  isAuthenticated = signal<boolean>(
    !!localStorage.getItem('token')
  );

  register(data: AuthRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/register`, data)
      .pipe(tap(response => this.saveSession(response)));
  }

  login(data: AuthRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, data)
      .pipe(tap(response => this.saveSession(response)));
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('email');

    this.currentUser.set(null);
    this.isAuthenticated.set(false);
  }

  private saveSession(response: AuthResponse): void {
    localStorage.setItem('token', response.token);
    localStorage.setItem('email', response.email);

    this.currentUser.set(response.email);
    this.isAuthenticated.set(true);
  }
}