import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';

import { OperationPlanService } from '../../services/operation-plan.service';
import { OperationPlanDTO } from '../../models/operation-plan.dto';
import { OperationPlanEditDialog } from './operation-plan.dialog';
import { MatCard } from '@angular/material/card';

@Component({
  selector: 'app-operation-plan-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatDialogModule,
    MatCard
  ],
  templateUrl: './operation-plan-list.component.html',
  styleUrls: ['./operation-plan-list.component.scss']
})
export class OperationPlanListComponent {

  private service = inject(OperationPlanService);
  private dialog = inject(MatDialog);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  /** SSR-loaded data */
  dataSource = new MatTableDataSource<OperationPlanDTO>(
    this.route.snapshot.data['plans'] ?? []
  );

  loading = false;

  // Filters (browser-side)
  startDate = '';
  endDate = '';
  vesselId = '';

  displayedColumns = ['date', 'vvnId', 'algorithm', 'totalDelay', 'actions'];

  // 🔁 Browser-only refreshes (filters, buttons)
  search() {
    this.loading = true;

    if (this.startDate && this.endDate) {
      this.service.getByDateRange(this.startDate, this.endDate).subscribe({
        next: data => {
          this.dataSource.data = data;
          this.loading = false;
        },
        error: () => this.loading = false
      });
    } else if (this.vesselId) {
      this.service.getByVessel(this.vesselId).subscribe({
        next: data => {
          this.dataSource.data = data;
          this.loading = false;
        },
        error: () => this.loading = false
      });
    } else {
      this.reloadAll();
    }
  }

  reloadAll() {
    this.loading = true;
    this.service.getAll().subscribe({
      next: data => {
        this.dataSource.data = data;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  clearFilters() {
    this.startDate = '';
    this.endDate = '';
    this.vesselId = '';
    this.reloadAll();
  }

  create() {
    this.router.navigate(['/operation-plans/create']);
  }

  edit(plan: OperationPlanDTO) {
    const dialogRef = this.dialog.open(OperationPlanEditDialog, {
      width: '800px',
      data: plan
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.search();
    });
  }
}
