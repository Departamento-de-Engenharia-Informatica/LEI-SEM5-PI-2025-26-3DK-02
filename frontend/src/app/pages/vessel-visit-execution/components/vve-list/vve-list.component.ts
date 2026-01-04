import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { VveCompleteDialogComponent } from './vve-complete-dialog.component';

import { VveService } from '../../services/vve.service';
import { VesselVisitExecutionDto } from '../../models/vve.dto';

// dialog component loaded dynamically to avoid static import resolution issues

@Component({
  selector: 'app-vve-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTooltipModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,
  ],
  templateUrl: 'vve-list.component.html',
  styleUrls: ['vve-list.component.scss']
})
export class VveListComponent implements OnInit {

  private vveService = inject(VveService);
  private dialog = inject(MatDialog);

  /** DataSource correto do Angular Material */
  dataSource = new MatTableDataSource<VesselVisitExecutionDto>();

  // filtro atual (guardado por conveniência)
  currentFilter = '';

  // explicit vessel and status filters (server-side)
  vesselFilter = '';
  statusFilter = '';
  // explicit VVN filter (server-side)
  vvnFilter = '';

  // filtro por intervalo de datas (actualArrivalTime)
  startDate: Date | null = null;
  endDate: Date | null = null;

  // Predicate global para filtrar VVEs por campos relevantes
  private createFilterPredicate() {
    return (data: VesselVisitExecutionDto, filter: string) => {
      // filter string encodes text|startISO|endISO
      const [textPart, startISO, endISO] = (filter || '').split('|');
      const text = (textPart || '').trim().toLowerCase();

      // Text matching (if provided)
      if (text) {
        const fields = [
          data.vvnId,
          data.vesselIdentifier,
          data.plannedDockId,
          data.status,
          data.domainId,
          data.creatorUserId
        ];
        const matched = fields.some(field => !!field && field.toString().toLowerCase().includes(text));
        if (!matched) return false;
      }

      // Date range matching (if provided)
      if (startISO || endISO) {
        const dateStr = data.actualArrivalTime;
        if (!dateStr) return false; // if filtering by date but element has no date, exclude
        const d = new Date(dateStr);
        if (startISO) {
          const start = new Date(startISO);
          if (d < start) return false;
        }
        if (endISO) {
          const end = new Date(endISO);
          if (d > end) return false;
        }
      }

      return true;
    };
  }

  displayedColumns: string[] = [
    'vvnId',
    'plannedDockId',
    'vesselIdentifier',
    'actualArrivalTime',
    'creatorUserId',
    'totalTurnaroundMinutes',
    'berthOccupancyMinutes',
    'waitingForBerthMinutes',
    'domainId',
    'status',
    'actions'
  ];

  ngOnInit(): void {
    // configura o predicate do filtro antes de carregar os dados
    this.dataSource.filterPredicate = this.createFilterPredicate();
    this.loadVves();
  }

  // Load using server-side query (will fetch initial page when no filters)
  loadVves(): void {
    this.loadVvesFromServer();
  }

  loadVvesFromServer(page = 1, pageSize = 100): void {
    const options: any = { page, pageSize };
    if (this.startDate) options.startDate = new Date(this.startDate).toISOString();
    if (this.endDate) options.endDate = new Date(this.endDate).toISOString();
    if (this.vesselFilter) options.vesselIdentifier = this.vesselFilter;
    if (this.vvnFilter) options.vvnId = this.vvnFilter;
    if (this.statusFilter) options.status = this.statusFilter;

    this.vveService.query(options).subscribe({
      next: (resp) => {
        // API returns { items, total, page, pageSize }
        this.dataSource.data = resp.items || [];
      },
      error: (err) => {
        console.warn('Server-side query failed, falling back to getAll', err);
        // fallback to client-side full fetch
        this.vveService.getAll().subscribe({ next: data => this.dataSource.data = data, error: e => console.error(e) });
      }
    });
  }

  // Aplica filtro global no DataSource (chamar a cada alteração do input)
  applyFilter(filterValue: string): void {
    this.currentFilter = filterValue || '';
    // keep client-side text filtering for quick searches but also update server-side
    this.updateFilterString();
    // Do NOT auto-map the free-text filter to server-side vessel/vvn filters.
    // Global text filtering remains client-side only. For server-side searches use the dedicated inputs (Navio, Estado, VVN).
  }

  // chamador genérico para atualizar data de início
  onStartDateChange(value: Date | null): void {
    this.startDate = value;
    this.updateFilterString();
    this.loadVvesFromServer();
  }

  // chamador genérico para atualizar data de fim
  onEndDateChange(value: Date | null): void {
    this.endDate = value;
    this.updateFilterString();
    this.loadVvesFromServer();
  }

  onVesselFilterChange(value: string): void {
    this.vesselFilter = value || '';
    this.loadVvesFromServer();
  }

  onStatusFilterChange(value: string): void {
    this.statusFilter = value || '';
    this.loadVvesFromServer();
  }

  onVvnFilterChange(value: string): void {
    this.vvnFilter = value || '';
    this.loadVvesFromServer();
  }

  // Constrói a string de filtro que o predicate entende: text|startISO|endISO
  private updateFilterString(): void {
    const text = (this.currentFilter || '').trim().toLowerCase();
    let startISO = '';
    let endISO = '';
    if (this.startDate) {
      const s = new Date(this.startDate);
      s.setHours(0, 0, 0, 0);
      startISO = s.toISOString();
    }
    if (this.endDate) {
      const e = new Date(this.endDate);
      e.setHours(23, 59, 59, 999);
      endISO = e.toISOString();
    }
    this.dataSource.filter = `${text}|${startISO}|${endISO}`;
  }

  // Open the complete dialog and call API
  openCompleteDialog(vve: VesselVisitExecutionDto) {
    // Open the bundled dialog component with a larger width so it doesn't look cramped
    const ref = this.dialog.open(VveCompleteDialogComponent, {
      data: { vve },
      width: '800px',
      maxWidth: '90vw'
    });

    ref.afterClosed().subscribe(result => {
      if (!result) return; // cancelled
      const operatorId = result.operatorId || 'system';
      this.vveService.completeVVE(
        vve.domainId,
        result.actualUnberthTime,
        result.actualPortDepartureTime,
        operatorId,
        result.berthOccupancyMinutes ?? null,
        result.departureOffsetMinutes ?? null
      )
        .subscribe({
          next: (resp) => {
            // If the server returned the updated VVE DTO, apply it to the local table for immediate feedback.
            if (resp && resp.domainId) {
              const items = this.dataSource.data.slice();
              const idx = items.findIndex(i => i.domainId === resp.domainId);
              if (idx >= 0) {
                items[idx] = resp;
              } else {
                // If not present, prepend so user sees it
                items.unshift(resp);
              }
              this.dataSource.data = items;
            } else {
              // fallback: reload from server
              this.loadVvesFromServer();
            }
          },
          error: (err) => {
            console.error('Failed to complete VVE', err);
            alert('Failed to mark VVE as completed: ' + (err?.error?.error || err?.message || err));
          }
        });
    });
  }

}
