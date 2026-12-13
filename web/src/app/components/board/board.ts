//Acá es donde vive la lógica del tablero

import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { ApplicationApi } from '../../services/application-api';
import { ApplicationStatus, JobApplication } from '../../models/job-application';
import { ApplicationForm } from '../application-form/application-form';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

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
  auth = inject(Auth);
  private router = inject(Router);

  applications = signal<JobApplication[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  editing = signal<JobApplication | null>(null);
  deleting = signal<JobApplication | null>(null);
  formOpen = signal(false);
  deleteState = signal<'idle' | 'loading' | 'success' | 'error'>('idle');
  search = signal('');// guarda el texto escrito en la caja. Empieza vacío.
  showForm = signal(false);

  // Acá es la logica del filtrado por busqueda
  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.applications();// si no hay nada escrito, devuelve todas las postulaciones sin filtrar.
    return this.applications().filter((a) => [a.company, a.position, a.notes ?? ''].some((text) => text.toLowerCase().includes(q)),
    );
  })

  columns = computed(() =>
    COLUMNS.map((col) => ({
      ...col,
      items: this.filtered().filter((a) => a.status === col.status),
    })),
  );

  chartData = computed(() =>
    COLUMNS.map((col) => ({
      label: col.label,
      status: col.status,
      total: this.applications().filter(
        (a) => a.status === col.status
      ).length,
    })),
  );

  stats = computed(() => {
    const apps = this.applications();

    const total = apps.length;
    const applied = apps.filter((a) => a.status === 'Applied').length;
    const interviews = apps.filter((a) => a.status === 'Interview').length;
    const offers = apps.filter((a) => a.status === 'Offer').length;

    const conversion = applied > 0
      ? Math.round((interviews / applied) * 100)
      : 0;

    return {
      total,
      applied,
      interviews,
      offers,
      conversion,
    };
  });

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

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  onSaved(item: JobApplication): void {
    this.applications.update((list) =>
      list.some((a) => a.id === item.id)
        ? list.map((a) => (a.id === item.id ? item : a))
        : [item, ...list],
    );

    this.editing.set(null);
    this.showForm.set(false);
  }

  onEdit(item: JobApplication): void {
    this.editing.set(item);
    this.formOpen.set(true);
  }

  onNew(): void {
    this.editing.set(null);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editing.set(null);
  }
  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  askDelete(item: JobApplication): void {
    this.deleteState.set('idle');
    this.deleting.set(item);
  }

  cancelDelete(): void {
    if (this.deleteState() === 'loading' || this.deleteState() === 'success') return;
    this.deleting.set(null);
    this.deleteState.set('idle');
  }

  confirmDelete(): void {
    const item = this.deleting();
    if (!item || this.deleteState() === 'loading') return;

    this.deleteState.set('loading');

    this.api.remove(item.id).subscribe({
      next: () => {
        this.deleteState.set('success');
        setTimeout(() => {
          this.applications.update((list) => list.filter((a) => a.id !== item.id));
          this.deleting.set(null);
          this.deleteState.set('idle');
        }, 1000);
      },
      error: () => this.deleteState.set('error'),
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cancelDelete();
    this.closeForm();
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