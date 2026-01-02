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
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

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
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './incident-type-create.component.html',
  styleUrls: ['./incident-type-create.component.scss']
})
export class IncidentTypeCreateComponent implements OnInit {

  private fb = inject(FormBuilder);
  private service = inject(IncidentTypeService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  loading = false;
  error: string | null = null;
  allTypes: IncidentTypeDTO[] = []; // Para selecionar parent

  // Uso fb.group normal para permitir que parentTypeId seja null
  form = this.fb.group({
    code: ['', [Validators.required, Validators.pattern(/^T-INC\d{3}$/)]],
    name: ['', Validators.required],
    description: ['', Validators.required],
    severity: ['Minor' as IncidentSeverity, Validators.required],
    parentTypeId: [null as string | null], // Inicializa explicitamente como null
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
        console.error('Erro ao carregar tipos para dropdown', err);
        // Não bloqueamos a criação se falhar o carregamento dos pais
      }
    });
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;

    const rawValue = this.form.getRawValue();

    // CONSTRUÇÃO SEGURA DO PAYLOAD
    // Garantimos que parentTypeId é 'undefined' se for null ou vazio,
    // assim o JSON.stringify nem sequer envia o campo para o backend (evita erro 500)
    const payload: CreateIncidentTypeDTO = {
      code: rawValue.code!,
      name: rawValue.name!,
      description: rawValue.description!,
      severity: rawValue.severity as IncidentSeverity,
      parentTypeId: rawValue.parentTypeId ? rawValue.parentTypeId : undefined,
      createdBy: rawValue.createdBy || 'system'
    };

    console.log('Payload a enviar:', payload);

    this.service.createIncidentType(payload).subscribe({
      next: () => {
        this.snackBar.open('Tipo criado com sucesso!', 'OK', { duration: 3000 });
        this.router.navigate(['/incident-types']);
      },
      error: (err: any) => {
        console.error('Erro backend:', err);
        // Tenta apanhar a mensagem específica do Joi/Celebrate
        this.error = err?.error?.message || err?.error || 'Erro desconhecido ao criar incidente.';
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/incident-types']);
  }
}
