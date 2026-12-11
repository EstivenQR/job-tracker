//Acá es donde vive la lógica del tablero

import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { ApplicationApi } from '../../services/application-api';
import { ApplicationStatus, JobApplication } from '../../models/job-application';
import { ApplicationForm } from '../application-form/application-form';

const COLUMNS: { status: ApplicationStatus; label: string }[] = [
  { status: 'Wishlist', label: 'Por postular' },
  { status: 'Applied', label: 'Postulado' },
  { status: 'Interview', label: 'Entrevista' },
  { status: 'Offer', label: 'Oferta' },
  { status: 'Rejected', label: 'Rechazado' },
];

@Component({
  selector: 'app-board',
  imports: [ApplicationForm, CdkDropListGroup, CdkDropList, CdkDrag],
  templateUrl: './board.html',
  styleUrl: './board.scss',
})
export class Board implements OnInit {
  private api = inject(ApplicationApi);

  applications = signal<JobApplication[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  editing = signal<JobApplication | null>(null);


  columns = computed(() =>
    COLUMNS.map((col) => ({
      ...col,
      items: this.applications().filter((a) => a.status === col.status),
    })),
  );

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

  onSaved(item: JobApplication): void {
    this.applications.update((list) =>
      list.some((a) => a.id === item.id)
        ? list.map((a) => (a.id === item.id ? item : a))
        : [item, ...list],
    );
    this.editing.set(null);
  }

  onEdit(item: JobApplication): void {
    this.editing.set(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onDelete(item: JobApplication): void {
    if (!confirm(`¿Eliminar "${item.position}" en ${item.company}?`)) return;

    const snapshot = this.applications();
    this.applications.update((list) => list.filter((a) => a.id !== item.id));
    this.error.set(null);

    this.api.remove(item.id).subscribe({
      error: () => {
        this.applications.set(snapshot);
        this.error.set('No se pudo eliminar. La tarjeta fue restaurada.');
      },
    });
  }

  onDrop(event: CdkDragDrop<ApplicationStatus>, newStatus: ApplicationStatus): void {
    const item: JobApplication = event.item.data;
    if (item.status === newStatus) return;

    const previous = item.status;
    this.setStatus(item.id, newStatus);
    this.error.set(null);

    this.api.updateStatus(item.id, newStatus).subscribe({
      error: () => {
        this.setStatus(item.id, previous);
        this.error.set('No se pudo mover la tarjeta. Se devolvió a su columna.');
      },
    });
  }

  private setStatus(id: number, status: ApplicationStatus): void {
    this.applications.update((list) => list.map((a) => (a.id === id ? { ...a, status } : a)));
  }
}