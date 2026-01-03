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

  // Predicate global para filtrar VVEs por campos relevantes
  private createFilterPredicate() {
    return (data: VesselVisitExecutionDto, filter: string) => {
      if (!filter) return true;
      const f = filter.trim().toLowerCase();
      const fields = [
        data.vvnId,
        data.vesselIdentifier,
        data.plannedDockId,
        data.status,
        data.domainId,
        data.creatorUserId
      ];
      return fields.some(field => !!field && field.toString().toLowerCase().includes(f));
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
    this.dataSource.filter = this.currentFilter.trim().toLowerCase();
  }


}
