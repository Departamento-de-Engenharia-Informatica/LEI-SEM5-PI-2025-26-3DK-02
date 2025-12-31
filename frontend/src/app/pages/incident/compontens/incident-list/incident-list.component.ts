import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IncidentService } from '../../services/incident.service';
import { IncidentDto } from '../../models/incident.dto';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-incident-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatInputModule
  ],
  templateUrl: './incident-list.component.html',
  styleUrls: ['./incident-list.component.scss']
})
export class IncidentListComponent implements OnInit {
  private incidentService = inject(IncidentService);
  private router = inject(Router);

  incidents: IncidentDto[] = [];
  loading = true;
  error: string | null = null;

  filterSeverity = '';
  filterStatus = '';
  filterStartDate: Date | null = null;
  filterEndDate: Date | null = null;

  displayedColumns: string[] = [
    'status',
    'type',
    'severity',
    'description',
    'startTime',
    'endTime',
    'duration',
    'vves',
    'actions'
  ];

  ngOnInit(): void {
    this.loadIncidents();
  }

  loadIncidents(): void {
    console.log('loadIncidents chamado');

    this.loading = true;
    this.error = null;

    const params = {
      severity: this.filterSeverity || undefined,
      status: this.filterStatus || undefined,
      startDate: this.filterStartDate?.toISOString() || undefined, // ← NOVO
      endDate: this.filterEndDate?.toISOString() || undefined      // ← NOVO
    };

    console.log('--- A solicitar incidentes ao Backend ---');
    console.log('Parâmetros de filtro:', params);

    this.incidentService.getIncidents(params).subscribe({
      next: (data) => {
        console.log('Dados recebidos com sucesso:', data);
        this.incidents = data || [];
        this.loading = false;

        if (this.incidents.length === 0) {
          console.warn('A lista de incidentes retornou vazia.');
        }
      },
      error: (err) => {
        console.error('ERRO detetado na subscrição de incidentes:', err);
        this.error = 'Não foi possível carregar a lista. O servidor reportou um erro interno.';
        this.loading = false;

        if (err.status === 500) {
          console.error('Causa provável: Registos corrompidos (null) na base de dados do Backend.');
        }
      }
    });
  }

  clearDateFilters(): void {
    this.filterStartDate = null;
    this.filterEndDate = null;
    this.loadIncidents();
  }

  detachVVE(incidentId: string, vveId: string): void {
    if (confirm('Deseja desassociar esta VVE do incidente?')) {
      this.incidentService.removeVVEFromIncident(incidentId, vveId).subscribe({
        next: () => this.loadIncidents(),
        error: (err) => alert('Erro: ' + (err.error?.error || 'Não foi possível remover'))
      });
    }
  }

  getSeverityColor(severity: string): string {
    switch (severity) {
      case 'critical': return 'warn';
      case 'major': return 'accent';
      default: return '';
    }
  }

  formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${minutes} min`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (remainingMinutes === 0) {
      return `${hours}h`;
    }

    return `${hours}h ${remainingMinutes}min`;
  }

  onCreateNew(): void {
    this.router.navigate(['/incidents/create']);
  }

  onResolve(incidentId: string): void {
    const now = new Date().toISOString();
    this.incidentService.resolveIncident(incidentId, now).subscribe({
      next: () => this.loadIncidents(),
      error: (err) => alert('Erro ao resolver incidente: ' + (err.error?.error || 'Falha na comunicação'))
    });
  }
}
