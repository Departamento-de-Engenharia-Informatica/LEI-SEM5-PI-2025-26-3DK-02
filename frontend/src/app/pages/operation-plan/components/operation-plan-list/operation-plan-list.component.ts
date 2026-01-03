import { Component, OnInit } from '@angular/core';
import { OperationPlanService, OperationPlan } from '../../services/operation-plan.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-operation-plan-list',
  templateUrl: './operation-plan-list.component.html',
  styleUrls: ['./operation-plan-list.component.scss'],
  standalone: true,
  imports: [FormsModule,
    CommonModule
  ],
  
})
export class OperationPlanListComponent implements OnInit {

  operationPlans: OperationPlan[] = [];

  // Filters
  startDate: string | null = null;
  endDate: string | null = null;
  vesselIdentifier: string | null = null;

  // UI state
  isLoading = false;
  errorMessage: string | null = null;

  constructor(
    private operationPlanService: OperationPlanService
  ) {}

  /* =========================
   * LIFECYCLE
   * ========================= */
  ngOnInit(): void {
    this.loadAll();
  }

  /* =========================
   * LOAD ALL
   * ========================= */
  loadAll(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.operationPlanService.getAll().subscribe({
      next: plans => {
        this.operationPlans = plans;
        this.isLoading = false;
      },
      error: err => {
        this.handleError(err, 'Failed to load operation plans');
      }
    });
  }

  /* =========================
   * FILTER BY DATE RANGE
   * ========================= */
  filterByDateRange(): void {
    if (!this.startDate || !this.endDate) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.operationPlanService
      .getByDateRange(this.startDate, this.endDate)
      .subscribe({
        next: plans => {
          this.operationPlans = plans;
          this.isLoading = false;
        },
        error: err => {
          this.handleError(err, 'Failed to filter by date range');
        }
      });
  }

  /* =========================
   * FILTER BY VESSEL
   * ========================= */
  filterByVessel(): void {
    if (!this.vesselIdentifier || !this.vesselIdentifier.trim()) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.operationPlanService
      .getByVesselIdentifier(this.vesselIdentifier.trim())
      .subscribe({
        next: plans => {
          this.operationPlans = plans;
          this.isLoading = false;
        },
        error: err => {
          this.handleError(err, 'Failed to filter by vessel');
        }
      });
  }

  /* =========================
   * CLEAR FILTERS
   * ========================= */
  clearFilters(): void {
    this.startDate = null;
    this.endDate = null;
    this.vesselIdentifier = null;

    this.loadAll();
  }

  /* =========================
   * ERROR HANDLING
   * ========================= */
  private handleError(error: any, fallbackMessage: string): void {
    console.error('OperationPlanList error:', error);

    this.errorMessage =
      error?.error?.error ||
      error?.error?.message ||
      fallbackMessage;

    this.isLoading = false;
  }
}
