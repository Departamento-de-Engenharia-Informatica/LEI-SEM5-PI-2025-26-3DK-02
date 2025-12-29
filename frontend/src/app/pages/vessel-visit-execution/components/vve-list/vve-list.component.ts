import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource } from '@angular/material/table';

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
    MatIconModule
  ],
  templateUrl: './vve-list.component.html',
  styles: [
    `.list-card { margin: 2rem; }
    .spacer { flex: 1 1 auto; }
    table { width: 100%; margin-top: 1rem; }`
  ]
})
export class VveListComponent implements OnInit {
  private vveService = inject(VveService);

  // Usando MatTableDataSource para garantir que a tabela detecte mudanças
  vves = new MatTableDataSource<VesselVisitExecutionDto>();

  displayedColumns: string[] = [
    'domainId',
    'vvnId',
    'vesselIdentifier',
    'actualArrivalTime',
    'creatorUserId',
    'status',
    'executedOperations'
  ];

  ngOnInit(): void {
    this.loadVves();
  }

  loadVves(): void {
    this.vveService.getAll().subscribe({
      next: (data) => {
        console.log('VVEs recebidos:', data);
        this.vves.data = data;
      },
      error: (err) => console.error('Erro ao carregar VVEs', err)
    });
  }
}
