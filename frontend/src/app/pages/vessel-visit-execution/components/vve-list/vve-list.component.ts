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

import { VveService } from '../../services/vve.service';
import { VesselVisitExecutionDto } from '../../models/vve.dto';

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
  ],
  templateUrl: 'vve-list.component.html',
  styleUrls: ['vve-list.component.scss']
})
export class VveListComponent implements OnInit {

  private vveService = inject(VveService);

  /** DataSource correto do Angular Material */
  dataSource = new MatTableDataSource<VesselVisitExecutionDto>();

  // filtro atual (guardado por conveniência)
  currentFilter = '';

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
    'domainId',
    'status',
    'actions'
  ];

  ngOnInit(): void {
    // configura o predicate do filtro antes de carregar os dados
    this.dataSource.filterPredicate = this.createFilterPredicate();
    this.loadVves();
  }

  loadVves(): void {
    this.vveService.getAll().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        console.log('Dados carregados:', data);
      },
      error: (err) => console.error('Erro ao carregar VVEs', err)
    });
  }

  // Aplica filtro global no DataSource (chamar a cada alteração do input)
  applyFilter(filterValue: string): void {
    this.currentFilter = filterValue || '';
    this.updateFilterString();
  }

  // chamador genérico para atualizar data de início
  onStartDateChange(value: Date | null): void {
    this.startDate = value;
    this.updateFilterString();
  }

  // chamador genérico para atualizar data de fim
  onEndDateChange(value: Date | null): void {
    this.endDate = value;
    this.updateFilterString();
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

}
