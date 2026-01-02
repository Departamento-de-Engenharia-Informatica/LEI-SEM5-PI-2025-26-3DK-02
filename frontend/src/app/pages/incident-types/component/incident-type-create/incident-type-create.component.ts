// incident-type-create.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import {
  CreateIncidentTypeDTO,
  IncidentSeverity,
  IncidentTypeDTO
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
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './incident-type-create.component.html',
  styleUrls: ['./incident-type-create.component.scss']
})
export class IncidentTypeCreateComponent implements OnInit {

  private fb = inject(FormBuilder);
  private service = inject(IncidentTypeService);
  private router = inject(Router);

  loading = false;
  error: string | null = null;
  allTypes: IncidentTypeDTO[] = []; // Para selecionar parent

  form = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.pattern(/^T-INC\d{3}$/)]],
    name: ['', Validators.required],
    description: ['', Validators.required],
    severity: ['Minor' as IncidentSeverity, Validators.required],
    parentTypeId: [undefined as string | undefined],
    createdBy: [localStorage.getItem('email') || 'system']
  });

  ngOnInit(): void {
    this.loadAllTypes();
  }

  loadAllTypes(): void {
    this.service.getAll().subscribe({
      next: (types) => {
        this.allTypes = types;
      },
      error: (err) => {
        console.error('Erro ao carregar tipos', err);
      }
    });
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;

    const payload: CreateIncidentTypeDTO = this.form.getRawValue();

    this.service.createIncidentType(payload).subscribe({
      next: () => {
        this.router.navigate(['/incident-types']);
      },
      error: (err: any) => {
        this.error = err?.error?.error || 'Erro ao criar tipo de incidente';
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/incident-types']);
  }
}
