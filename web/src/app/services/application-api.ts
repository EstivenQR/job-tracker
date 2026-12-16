import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ApplicationInput,
  ApplicationStatus,
  JobApplication,
} from '../models/job-application';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApplicationApi {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/applications`;

  getAll(status?: ApplicationStatus): Observable<JobApplication[]> {
    const url = status ? `${this.baseUrl}?status=${status}` : this.baseUrl;
    return this.http.get<JobApplication[]>(url);
  }

  create(data: ApplicationInput): Observable<JobApplication> {
    return this.http.post<JobApplication>(this.baseUrl, data);
  }

  update(id: number, data: ApplicationInput): Observable<JobApplication> {
    return this.http.put<JobApplication>(`${this.baseUrl}/${id}`, data);
  }

  updateStatus(id: number, status: ApplicationStatus): Observable<JobApplication> {
    return this.http.patch<JobApplication>(`${this.baseUrl}/${id}/status`, { status });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}