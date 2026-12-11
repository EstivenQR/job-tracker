import { Component, inject, output, signal } from '@angular/core';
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

  created = output<JobApplication>();
  saving = signal(false);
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

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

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

    this.saving.set(true);
    this.error.set(null);

    this.api.create(input).subscribe({
      next: (item) => {
        this.created.emit(item);
        this.form.reset();
        this.saving.set(false);
      },
      error: () => {
        this.error.set('No se pudo guardar. Revisá los datos (la URL debe empezar con http).');
        this.saving.set(false);
      },
    });
  }
}