import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { IncidentService } from '../../services/incident.service';
import { CreatingIncidentDTO } from '../../models/incident.dto';
import { VveService } from '../../../vessel-visit-execution/services/vve.service';

@Component({
  selector: 'app-incident-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './incident-create.component.html',
  styleUrls: ['./incident-create.component.scss']
})
export class IncidentCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private incidentService = inject(IncidentService);
  private router = inject(Router);
  private vveService = inject(VveService);

  loading = false;
  error: string | null = null;
  availableVVEs: any[] = [];

  form = this.fb.group({
    incidentTypeId: ['', [Validators.required]],
    description: ['', [Validators.required]],
    severity: ['minor', [Validators.required]],
    startTime: ['', [Validators.required]],
    responsibleUserId: [localStorage.getItem('email') || 'system-user', [Validators.required]],
    affectedScope: ['all-ongoing', [Validators.required]],
    affectedVVEIds: [[] as string[]]
  });

  get selectedScope() {
    return this.form.get('affectedScope')?.value;
  }

  ngOnInit(): void {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    this.form.patchValue({
      startTime: now.toISOString().slice(0, 16)
    });

    this.loadVVEs();

    this.applyScopeLogic(this.selectedScope || 'all-ongoing');

    this.form.get('affectedScope')?.valueChanges.subscribe(scope => {
      this.applyScopeLogic(scope || '');
    });
  }

  loadVVEs(): void {
    this.loading = true;

    this.vveService.getAll().subscribe({
      next: (data) => {
        this.availableVVEs = data;
        this.loading = false;

        this.applyScopeLogic(this.selectedScope || 'all-ongoing');
      },
      error: (err) => {
        console.error('Erro ao carregar VVEs', err);
        this.error = 'Erro ao carregar visitas em execução.';
        this.loading = false;
      }
    });
  }


  private applyScopeLogic(scope: string): void {
    let ids: string[] = [];

    if (scope === 'all-ongoing') {
      ids = this.availableVVEs
        .filter(vve =>
          vve.status?.toLowerCase() === 'in progress'
        )
        .map(vve => vve.domainId);
    }
    else if (scope === 'upcoming') {
      ids = this.availableVVEs
        .filter(vve =>
          vve.status?.toLowerCase() === 'planned' ||
          vve.status?.toLowerCase() === 'scheduled'
        )
        .map(vve => vve.domainId);
    }

    if (scope !== 'manual') {
      this.form.patchValue({ affectedVVEIds: ids });
    }
  }


  goBack(): void {
    this.router.navigate(['/incidents']);
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = null;

    const payload = this.form.getRawValue() as CreatingIncidentDTO;

    this.incidentService.createIncident(payload).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/incidents']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.error || 'Erro ao comunicar com o servidor.';
      }
    });
  }
}
