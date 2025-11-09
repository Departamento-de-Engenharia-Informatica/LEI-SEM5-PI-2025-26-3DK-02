import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DockService } from '../../services/dock.service';
import { FeedbackService } from '../../../../shared/services/feedback.service';
import { MaterialModule } from '../../../../shared/material.module';

@Component({
  selector: 'app-dock-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule],
  templateUrl: './dock-create.component.html',
  styleUrls: ['./dock-create.component.scss']
})
export class DockCreateComponent {
  private fb = inject(FormBuilder);
  private dockService = inject(DockService);
  private feedback = inject(FeedbackService);
  private router = inject(Router);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    location: ['', Validators.required],
    length: [0, [Validators.required, Validators.min(0.0001)]],
    depth: [0, [Validators.required, Validators.min(0.0001)]],
    maxDraft: [0, [Validators.required, Validators.min(0.0001)]],
    STSCranes: [0, [Validators.required, Validators.min(0)]],
    vesselTypes: [[]]
  });

  loading = false;

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.dockService.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading = false;
        this.feedback.showSuccess('Doca criada com sucesso.');
        this.router.navigate(['/docks']);
      },
      error: (err) => {
        this.loading = false;
        if (err && typeof err === 'object') {
          Object.keys(err).forEach(field => {
            const control = this.form.get(field);
            control?.setErrors({ serverError: err[field] });
          });
        } else {
          this.feedback.showError(err, 'Erro ao criar a doca.');
        }
      }
    });
  }

  goBack() {
    this.router.navigate(['/docks']);
  }

  getError(controlName: string) {
    const ctrl = this.form.get(controlName);
    if (!ctrl) return null;
    if (ctrl.hasError('required')) return 'Campo obrigatório';
    if (ctrl.hasError('min')) return 'Valor inválido';
    if (ctrl.hasError('serverError')) return ctrl.getError('serverError');
    return null;
  }
}
