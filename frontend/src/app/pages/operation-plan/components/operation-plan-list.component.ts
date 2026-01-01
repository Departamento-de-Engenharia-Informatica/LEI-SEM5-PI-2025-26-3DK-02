import { Component, OnInit, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { OperationPlanService } from '../services/operation-plan.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

/* ================= DTOs used by the table ================= */

export interface OperationPlanRow {
  planId: string;
  date: string;
  vesselName: string;
  dock: string;
  startTime: number;
  endTime: number;
  totalDelay: number;
}

/* ================= COMPONENT ================= */

@Component({
  selector: 'app-operation-plan-list',
  templateUrl: './operation-plan-list.component.html',
  styleUrls: ['./operation-plan-list.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
    standalone: true
})
export class OperationPlanListComponent implements OnInit {

  /* ================= TABLE ================= */

  displayedColumns: string[] = [
    'date',
    'vesselName',
    'dock',
    'startTime',
    'endTime',
    'totalDelay'
  ];

  /* ================= STATE ================= */

  loading = signal(false);
  error = signal<string | null>(null);

  plans = signal<OperationPlanRow[]>([]);

  /* ================= FILTERS ================= */

  startDate = signal<string>('');
  endDate = signal<string>('');
  vesselIdentifier = signal<string>('');

  /* ================= SORTING ================= */

  sortField = signal<'startTime' | 'vesselName' | 'totalDelay'>('startTime');
  sortDirection = signal<'asc' | 'desc'>('asc');

  /* ================= FILTERED + SORTED DATA ================= */

  filteredPlans = computed(() => {
    const data = [...this.plans()];

    data.sort((a, b) => {
      const field = this.sortField();
      const dir = this.sortDirection() === 'asc' ? 1 : -1;

      if (a[field] < b[field]) return -1 * dir;
      if (a[field] > b[field]) return 1 * dir;
      return 0;
    });

    return data;
  });

  /* ================= CONSTRUCTOR ================= */

  constructor(
    private operationPlanService: OperationPlanService,
    private router: Router
  ) {}

  /* ================= INIT ================= */

  ngOnInit(): void {
    this.search();
  }

  /* ================= SEARCH ================= */

  async search(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      let result: any[] = [];

      if (this.vesselIdentifier()) {
        result = await this.operationPlanService.getByVesselIdentifier(
          this.vesselIdentifier()
        );

      } else if (this.startDate() && this.endDate()) {
        result = await this.operationPlanService.getByDateRange(
          this.startDate(),
          this.endDate()
        );

      } else if (this.startDate()) {
        result = await this.operationPlanService.getByDate(this.startDate());

      } else {
        result = await this.operationPlanService.getAll();
      }

      this.plans.set(this.flattenPlans(result));

    } catch (err: any) {
      this.error.set(err.message || 'Erro ao carregar planos de operação');
    } finally {
      this.loading.set(false);
    }
  }

  /* ================= TRANSFORM BACKEND DATA ================= */

  private flattenPlans(plans: any[]): OperationPlanRow[] {
    const rows: OperationPlanRow[] = [];

    for (const plan of plans) {
      for (const op of plan.operations || []) {
        rows.push({
          planId: plan.id,
          date: plan.date,
          vesselName: op.vesselName,
          dock: op.dock,
          startTime: op.startTime,
          endTime: op.endTime,
          totalDelay: plan.totalDelay ?? 0
        });
      }
    }

    return rows;
  }

  /* ================= SORTING ================= */

  setSort(field: 'startTime' | 'vesselName' | 'totalDelay'): void {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
  }

  /* ================= UI HELPERS ================= */

  clearFilters(): void {
    this.startDate.set('');
    this.endDate.set('');
    this.vesselIdentifier.set('');
    this.search();
  }
}
