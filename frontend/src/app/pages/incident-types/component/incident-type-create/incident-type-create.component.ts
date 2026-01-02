import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';

import {
  CreateIncidentTypeDTO,
  IncidentSeverity
} from '../../models/incident-type.dto';
import { IncidentTypeService } from '../../service/incident-type.service';

@Component({
  selector: 'app-incident-type-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule
  ],
  templateUrl: './incident-type-create.component.html',
  styleUrls: ['./incident-type-create.component.scss']
})
export class IncidentTypeCreateComponent {

  private fb = inject(FormBuilder);
  private service = inject(IncidentTypeService);
  private router = inject(Router);

  loading = false;
  error: string | null = null;

  form = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: ['', Validators.required],
    severity: ['Minor' as IncidentSeverity, Validators.required],
    parentTypeId: [undefined as string | undefined],
    createdBy: [localStorage.getItem('email') || 'system']
  });

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;

    const payload: CreateIncidentTypeDTO = this.form.getRawValue();

    this.service.createIncidentType(payload).then(
      () => this.router.navigate(['/incident-types']),
      (err: any) => {
        this.error = err?.message || 'Erro ao criar tipo de incidente';
        this.loading = false;
      }
    );
  }

  goBack(): void {
    this.router.navigate(['/incident-types']);
  }
}
