import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IncidentService } from '../../services/incident.service';
import { VveService } from '../../../vessel-visit-execution/services/vve.service';
import { IncidentDto } from '../../models/incident.dto';
import { VesselVisitExecutionDto } from '../../../vessel-visit-execution/models/vve.dto';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';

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
    MatSelectModule
  ],
  templateUrl: './incident-list.component.html',
  styleUrls: ['./incident-list.component.scss']
})
export class IncidentListComponent implements OnInit {
  private incidentService = inject(IncidentService);
  private vveService = inject(VveService);
  private router = inject(Router);

  incidents: IncidentDto[] = [];
  vessels: VesselVisitExecutionDto[] = [];
  loading = true;
  error: string | null = null;

  filterSeverity = '';
  filterStatus = '';
  filterVessel = '';

  displayedColumns: string[] = [
    'status',
    'type',
    'severity',
    'creator',
    'description',
    'startTime',
    'endTime',
    'duration',
    'vves',
    'actions'
  ];

  ngOnInit(): void {
    this.loadInitialData();
  }

  async loadInitialData() {
    this.loading = true;
    this.vveService.getAll().subscribe({
      next: (vves) => {
        this.vessels = this.getUniqueVessels(vves);
        this.loadIncidents();
      },
      error: () => {
        console.error('Erro ao carregar navios');
        this.loadIncidents();
      }
    });
  }

  private getUniqueVessels(vves: VesselVisitExecutionDto[]): VesselVisitExecutionDto[] {
    const uniqueIdentifiers = new Set();
    return vves.filter(vve => {
      if (uniqueIdentifiers.has(vve.vesselIdentifier)) {
        return false;
      }
      uniqueIdentifiers.add(vve.vesselIdentifier);
      return true;
    });
  }

  loadIncidents(): void {
    this.loading = true;
    this.error = null;

    const params = {
      severity: this.filterSeverity || undefined,
      status: this.filterStatus || undefined,
      vesselIdentifier: this.filterVessel || undefined
    };

    this.incidentService.getIncidents(params).subscribe({
      next: (data) => {
        this.incidents = data || [];
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erro ao carregar a lista de incidentes.';
        this.loading = false;
      }
    });
  }

  formatDuration(minutes: number): string {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const rem = minutes % 60;
    return rem === 0 ? `${hours}h` : `${hours}h ${rem}min`;
  }

  getSeverityColor(severity: string): string {
    switch (severity) {
      case 'critical': return 'warn';
      case 'major': return 'accent';
      default: return '';
    }
  }

  onCreateNew(): void { this.router.navigate(['/incidents/create']); }

  onResolve(incidentId: string): void {
    const now = new Date().toISOString();
    this.incidentService.resolveIncident(incidentId, now).subscribe({
      next: () => this.loadIncidents(),
      error: (err) => alert('Erro ao resolver')
    });
  }

  detachVVE(incidentId: string, vveId: string): void {
    if (confirm('Remover VVE?')) {
      this.incidentService.removeVVEFromIncident(incidentId, vveId).subscribe({
        next: () => this.loadIncidents()
      });
    }
  }
}
