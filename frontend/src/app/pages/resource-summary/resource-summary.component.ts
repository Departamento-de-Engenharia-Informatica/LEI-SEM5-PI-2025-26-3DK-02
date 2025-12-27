import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ResourceSummaryService } from './resource-summary.service';
import { ResourceSummary } from './resource-summary.model'; // ← Importar do model
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-resource-summary',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatTableModule
  ],
  templateUrl: './resource-summary.component.html',
  styleUrls: ['./resource-summary.component.scss']
})
export class ResourceSummaryComponent {
  resourceType: 'DOCK' | 'CRANE' | 'STAFF' = 'DOCK';
  resourceId: string = '';
  startDate: string = '';
  endDate: string = '';

  summary?: ResourceSummary;
  loading = false;
  errorMessage = '';

  displayedColumns = ['resourceType','resourceId','totalAllocatedTime','numberOfOperations'];

  constructor(private service: ResourceSummaryService) {}

  fetchSummary() {
    if (!this.resourceId || !this.startDate || !this.endDate) {
      this.errorMessage = 'Preencha todos os campos';
      this.summary = undefined;
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.summary = undefined;

    this.service.getSummary(this.resourceType, this.resourceId, this.startDate, this.endDate)
      .subscribe({
        next: res => {
          this.summary = res;
          this.loading = false;
        },
        error: err => {
          if (err.status === 404) {
            this.errorMessage = 'Nenhum plano de operação encontrado para os filtros selecionados';
          } else {
            this.errorMessage = 'Erro ao buscar resumo: ' + (err.error?.message || err.message || 'Erro desconhecido');
          }
          this.summary = undefined;
          this.loading = false;
        }
      });
  }
}
