import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DockService } from '../../services/dock.service';
import { FeedbackService } from '../../../../shared/services/feedback.service';
import { MaterialModule } from '../../../../shared/material.module';

@Component({
  selector: 'app-dock-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule],
  templateUrl: './dock-edit.component.html',
  styleUrls: ['./dock-edit.component.scss']
})
export class DockEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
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
  id: string | null = null;

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) this.load();
  }

  load(): void {
    if (!this.id) return;
    this.loading = true;
    this.dockService.getById(this.id).subscribe({
      next: (d) => {
        this.form.patchValue({
          name: d.name,
          location: d.location,
          length: d.length,
          depth: d.depth,
          maxDraft: d.maxDraft,
          STSCranes: d.STSCranes,
          vesselTypes: d.vesselTypes
        });
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showError(err, 'Erro ao carregar a doca.');
      }
    });
  }

  submit() {
    if (!this.id) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const vals = this.form.value;

    this.dockService.updateDimensions(this.id, vals.length, vals.depth, vals.maxDraft).subscribe({
      next: () => {
        this.dockService.updateSTSCranes(this.id!, vals.STSCranes).subscribe({
          next: () => {
            this.feedback.showSuccess('Doca atualizada com sucesso.');
            this.loading = false;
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
              this.feedback.showError(err, 'Erro ao atualizar a doca.');
            }
          }
        });
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showError(err, 'Erro ao atualizar dimensões.');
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
