import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DockService } from '../../services/dock.service';
import { FeedbackService } from '../../../../../shared/services/feedback.service';
import { MaterialModule } from '../../../../../shared/material.module';
import { VesselTypeService, VesselTypeDTO } from '../../../vessel-types/services/vessel-types.service';

@Component({
  selector: 'app-dock-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule],
  templateUrl: './dock-create.component.html',
  styleUrls: ['./dock-create.component.scss']
})
export class DockCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dockService = inject(DockService);
  private feedback = inject(FeedbackService);
  private router = inject(Router);
  private vesselTypeService = inject(VesselTypeService);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    location: ['', Validators.required],
    length: [0, [Validators.required, Validators.min(0.0001)]],
    depth: [0, [Validators.required, Validators.min(0.0001)]],
    maxDraft: [0, [Validators.required, Validators.min(0.0001)]],
    stsCranes: [0, [Validators.required, Validators.min(0)]],
    vesselTypes: [[]] // multiple select
  });

  vesselTypesList: VesselTypeDTO[] = [];
  loading = false;

  ngOnInit(): void {
    this.loadVesselTypes();
  }

  /** Loads available vessel types from backend */
  private loadVesselTypes(): void {
    this.vesselTypeService.getAll().subscribe({
      next: (types) => {
        this.vesselTypesList = types.filter(t => t.active);
      },
      error: (err) => {
        this.feedback.showError(err, 'Erro ao carregar tipos de navio.');
      }
    });
  }

  /** Submits the dock creation form */
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dto = {
      ...this.form.getRawValue(),
      vesselTypes: this.form.value.vesselTypes || []
    };

    this.loading = true;
    this.dockService.create(dto).subscribe({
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

  goBack(): void {
    this.router.navigate(['/docks']);
  }

  getError(controlName: string): string | null {
    const ctrl = this.form.get(controlName);
    if (!ctrl) return null;
    if (ctrl.hasError('required')) return 'Campo obrigatório';
    if (ctrl.hasError('min')) return 'Valor inválido';
    if (ctrl.hasError('serverError')) return ctrl.getError('serverError');
    return null;
  }
}
