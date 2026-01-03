import { Component, OnInit } from '@angular/core';
import { OperationPlanService } from '../../services/operation-plan.service';
import { OperationPlanDTO } from '../../models/operation-plan.dto';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-operation-plan-list',
  templateUrl: './operation-plan-list.component.html',
  styleUrls: ['./operation-plan-list.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    FormsModule,
    ReactiveFormsModule,
  ]
})
export class OperationPlanListComponent implements OnInit {

  operationPlans: OperationPlanDTO[] = [];
  isLoading = false;
  errorMessage: string | null = null;

  // Filters
  startDate?: string;
  endDate?: string;
  vesselIdentifier?: string;

  constructor(private operationPlanService: OperationPlanService) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.operationPlanService.getAll().subscribe({
      next: (plans) => {
        this.operationPlans = plans;
        this.isLoading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Failed to load operation plans.';
        this.isLoading = false;
      }
    });
  }

  filterByDateRange(): void {
    if (!this.startDate || !this.endDate) return;

    this.isLoading = true;
    this.errorMessage = null;

    this.operationPlanService.getByDateRange(this.startDate, this.endDate).subscribe({
      next: (plans) => {
        this.operationPlans = plans;
        this.isLoading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Failed to filter by date range.';
        this.isLoading = false;
      }
    });
  }

  filterByVessel(): void {
    if (!this.vesselIdentifier) return;

    this.isLoading = true;
    this.errorMessage = null;

    this.operationPlanService.getByVessel(this.vesselIdentifier).subscribe({
      next: (plans) => {
        this.operationPlans = plans;
        this.isLoading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Failed to filter by vessel.';
        this.isLoading = false;
      }
    });
  }

  clearFilters(): void {
    this.startDate = undefined;
    this.endDate = undefined;
    this.vesselIdentifier = undefined;
    this.loadAll();
  }
}
