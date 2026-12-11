import { Component, OnInit, inject, signal } from '@angular/core';
import { ApplicationApi } from '../../services/application-api';
import { JobApplication } from '../../models/job-application';

@Component({
  selector: 'app-application-list',
  imports: [],
  templateUrl: './application-list.html',
  styleUrl: './application-list.scss',
})
export class ApplicationList implements OnInit {
  private api = inject(ApplicationApi);

  applications = signal<JobApplication[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.api.getAll().subscribe({
      next: (data) => {
        this.applications.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo conectar con la API. ¿Está corriendo?');
        this.loading.set(false);
      },
    });
  }
}