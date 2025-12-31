import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';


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
  ],
  templateUrl: 'vve-list.component.html',
  styleUrls: ['vve-list.component.scss']
})
export class VveListComponent implements OnInit {

  private vveService = inject(VveService);

  /** DataSource correto do Angular Material */
  dataSource = new MatTableDataSource<VesselVisitExecutionDto>();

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

constructor(private router: Router) {}



}
