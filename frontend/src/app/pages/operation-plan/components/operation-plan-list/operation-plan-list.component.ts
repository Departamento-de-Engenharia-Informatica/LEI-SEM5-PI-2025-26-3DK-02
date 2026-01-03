import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';

import { OperationPlanService } from '../../services/operation-plan.service';
import { OperationPlanDTO } from '../../models/operation-plan.dto';
import { OperationPlanEditDialog } from './operation-plan.dialog';

@Component({
  selector: 'app-operation-plan-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatInputModule, MatFormFieldModule,
    MatDatepickerModule, MatProgressSpinnerModule, MatTooltipModule, MatDialogModule
  ],
  templateUrl: './operation-plan-list.component.html',
  styleUrls: ['./operation-plan-list.component.scss']
})
export class OperationPlanListComponent implements OnInit {
  private service = inject(OperationPlanService);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  plans = signal<OperationPlanDTO[]>([]);
  loading = signal(false);

  // Filtros
  startDate = signal('');
  endDate = signal('');
  vesselId = signal('');

  displayedColumns = ['date', 'vvnId', 'algorithm', 'totalDelay', 'actions'];

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.loading.set(true);
    this.service.getAll().subscribe({
      next: (data) => {
        this.plans.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  search() {
    this.loading.set(true);

    if (this.startDate() && this.endDate()) {
      this.service.getByDateRange(this.startDate(), this.endDate()).subscribe({
        next: (data) => {
          this.plans.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
    } else if (this.vesselId()) {
      this.service.getByVessel(this.vesselId()).subscribe({
        next: (data) => {
          this.plans.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.loadAll();
    }
  }

  clearFilters() {
    this.startDate.set('');
    this.endDate.set('');
    this.vesselId.set('');
    this.loadAll();
  }

  create() {
    this.router.navigate(['/operation-plans/create']);
  }

  // Abre o Dialog de Edição
  edit(plan: OperationPlanDTO) {
    const dialogRef = this.dialog.open(OperationPlanEditDialog, {
      width: '800px',
      data: plan
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.search(); // Recarrega a lista se houve alteração
      }
    });
  }
}
