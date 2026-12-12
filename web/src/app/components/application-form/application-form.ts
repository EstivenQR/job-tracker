import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApplicationApi } from '../../services/application-api';
import {
  ApplicationInput,
  ApplicationStatus,
  JobApplication,
} from '../../models/job-application';

@Component({
  selector: 'app-application-form',
  imports: [ReactiveFormsModule],
  templateUrl: './application-form.html',
  styleUrl: './application-form.scss',
})
export class ApplicationForm {
  private fb = inject(FormBuilder);
  private api = inject(ApplicationApi);

  application = input<JobApplication | null>(null);
  saved = output<JobApplication>();
  cancelled = output<void>();

  saveState = signal<'idle' | 'loading' | 'success'>('idle');
  successMessage = signal('');
  error = signal<string | null>(null);

  statuses: ApplicationStatus[] = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

  form = this.fb.nonNullable.group({
    company: ['', [Validators.required, Validators.maxLength(200)]],
    position: ['', [Validators.required, Validators.maxLength(200)]],
    status: 'Wishlist' as ApplicationStatus,
    url: '',
    appliedAt: '',
    followUpAt: '',
    notes: '',
  });

  constructor() {
    effect(() => {
      const app = this.application();
      if (app) {
        this.form.setValue({
          company: app.company,
          position: app.position,
          status: app.status,
          url: app.url ?? '',
          appliedAt: app.appliedAt ?? '',
          followUpAt: app.followUpAt ?? '',
          notes: app.notes ?? '',
        });
      } else {
        this.form.reset();
      }
      this.error.set(null);
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.saveState() !== 'idle') return;

    const v = this.form.getRawValue();
    const input: ApplicationInput = {
      company: v.company.trim(),
      position: v.position.trim(),
      status: v.status,
      url: v.url.trim() || null,
      notes: v.notes.trim() || null,
      appliedAt: v.appliedAt || null,
      followUpAt: v.followUpAt || null,
    };

    const current = this.application();
    const request$ = current ? this.api.update(current.id, input) : this.api.create(input);

    this.saveState.set('loading');
    this.error.set(null);

    request$.subscribe({
      next: (item) => {
        this.successMessage.set(current ? 'Cambios guardados' : 'Postulación agregada');
        this.saveState.set('success');
        this.saved.emit(item);
        if (!current) this.form.reset();
        setTimeout(() => this.saveState.set('idle'), 1000);
      },
      error: () => {
        this.saveState.set('idle');
        this.error.set('No se pudo guardar. Revisá los datos (la URL debe empezar con http).');
      },
    });
  }
}