import { Component, OnInit } from '@angular/core';
import { OperationPlanService, OperationPlan } from '../../services/operation-plan.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-operation-plan-list',
  standalone: true,
  templateUrl: './operation-plan-list.component.html',
  styleUrls: ['./operation-plan-list.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ]
})
export class OperationPlanListComponent implements OnInit {

  operationPlans: OperationPlan[] = [];

  startDate: string | null = null;
  endDate: string | null = null;
  vesselIdentifier: string | null = null;

  isLoading = false;
  errorMessage: string | null = null;

  displayedColumns = ['date', 'vessel', 'algorithm', 'delay', 'status','expand'];

  constructor(
    private operationPlanService: OperationPlanService,
    private router: Router
  ) {}

  goCreate(): void {
    this.router.navigate(['/operation-plans/create']);
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.operationPlanService.getAll()
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: plans => this.operationPlans = plans ?? [],
        error: err => this.handleError(err, 'Erro ao carregar planos')
      });
  }

  filterByDateRange(): void {
    if (!this.startDate || !this.endDate) return;

    this.isLoading = true;
    this.errorMessage = null;

    this.operationPlanService
      .getByDateRange(this.startDate, this.endDate)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: plans => this.operationPlans = plans ?? [],
        error: err => this.handleError(err, 'Erro ao filtrar por datas')
      });
  }

  filterByVessel(): void {
    if (!this.vesselIdentifier?.trim()) return;

    this.isLoading = true;
    this.errorMessage = null;

    this.operationPlanService
      .getByVesselIdentifier(this.vesselIdentifier.trim())
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: plans => this.operationPlans = plans ?? [],
        error: err => this.handleError(err, 'Erro ao filtrar por navio')
      });
  }

  clearFilters(): void {
    this.startDate = null;
    this.endDate = null;
    this.vesselIdentifier = null;
    this.loadAll();
  }

  private handleError(error: any, fallback: string): void {
    console.error(error);
    this.errorMessage =
      error?.error?.message ||
      error?.message ||
      fallback;
  }

  expandedPlan: OperationPlan | null = null;

  toggleExpand(plan: OperationPlan): void {
  this.expandedPlan = this.expandedPlan === plan ? null : plan;
  }
}
