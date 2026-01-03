import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { IncidentService } from '../../services/incident.service';
import { VveService } from '../../../vessel-visit-execution/services/vve.service';

import { IncidentDto } from '../../models/incident.dto';
import { VesselVisitExecutionDto } from '../../../vessel-visit-execution/models/vve.dto';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';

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
    MatTooltipModule,
    MatSelectModule,
    MatInputModule,
    MatMenuModule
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
  loading = false;
  error: string | null = null;
  allVVEs: VesselVisitExecutionDto[] = [];

  filterSeverity = '';
  filterStatus = '';
  filterVessel = '';
  filterStartDate = '';
  filterEndDate = '';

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

  loadInitialData(): void {
    this.loading = true;

    this.vveService.getAll().subscribe({
      next: (vves) => {
        this.allVVEs = vves;
        this.vessels = this.getUniqueVessels(vves);
        this.loadIncidents();
      },
      error: () => {
        this.error = 'Erro ao carregar lista de navios.';
        this.loadIncidents();
      }
    });
  }

  private getUniqueVessels(vves: VesselVisitExecutionDto[]): VesselVisitExecutionDto[] {
    const seen = new Set<string>();

    return vves.filter(vve => {
      if (!vve.vesselIdentifier || seen.has(vve.vesselIdentifier)) {
        return false;
      }
      seen.add(vve.vesselIdentifier);
      return true;
    });
  }

  loadIncidents(): void {
    this.loading = true;
    this.error = null;

    const params = {
      severity: this.filterSeverity || undefined,
      status: this.filterStatus || undefined,
      startDate: this.filterStartDate || undefined,
      endDate: this.filterEndDate || undefined
    };

    this.incidentService.getIncidents(params).subscribe({
      next: (data) => {
        let incidents = data || [];

        if (this.filterVessel) {
          incidents = incidents.filter(incident =>
            incident.affectedVVEIds?.some(vveId => {
              const vve = this.vessels.find(v => v.domainId === vveId);
              return vve?.vesselIdentifier === this.filterVessel;
            })
          );
        }

        this.incidents = incidents;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Erro ao carregar incidentes.';
        this.loading = false;
      }
    });
  }

  getAvailableVVEsForIncident(incident: IncidentDto): VesselVisitExecutionDto[] {
    if (!this.allVVEs) return [];
      return this.allVVEs.filter(vve => !incident.affectedVVEIds?.includes(vve.domainId));
  }

  onAttachVVE(incidentId: string, vveId: string): void {
    if (!vveId) return;

    this.incidentService.addVVEToIncident(incidentId, vveId).subscribe({
      next: () => {
        this.loadIncidents();
      },
      error: (err) => {
        console.error(err);
        alert('Erro ao associar: ' + (err.error?.error || 'Erro interno'));
      }
    });
  }

  clearFilters(): void {
    this.filterSeverity = '';
    this.filterStatus = '';
    this.filterVessel = '';
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.loadIncidents();
  }

  formatDuration(minutes?: number): string {
    if (!minutes || minutes < 0) return '0 min';
    if (minutes < 60) return `${minutes} min`;

    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}min`;
  }

  getSeverityColor(severity: string): string {
    switch (severity) {
      case 'critical': return 'warn';
      case 'major': return 'accent';
      default: return '';
    }
  }

  onCreateNew(): void {
    this.router.navigate(['/incidents/create']);
  }

  onResolve(incidentId: string): void {
    const now = new Date().toISOString();
    this.incidentService.resolveIncident(incidentId, now).subscribe({
      next: () => this.loadIncidents(),
      error: (err) =>
        alert('Erro ao resolver: ' + (err.error?.error || 'Erro interno'))
    });
  }

  detachVVE(incidentId: string, vveId: string): void {
    if (confirm('Remover esta VVE do incidente?')) {
      this.incidentService.removeVVEFromIncident(incidentId, vveId).subscribe({
        next: () => this.loadIncidents()
      });
    }
  }
}
