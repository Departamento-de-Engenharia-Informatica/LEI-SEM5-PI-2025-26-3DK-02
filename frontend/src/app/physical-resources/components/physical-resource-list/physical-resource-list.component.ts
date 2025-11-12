import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MaterialModule } from '../../../../shared/material.module';
import { PhysicalResourceService, PhysicalResourceDto } from '../../services/physical-resources.services';
import { FeedbackService } from '../../../../shared/services/feedback.service';
import { ConfirmDialogComponent } from '../../../../../src/shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-physical-resource-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  templateUrl: './physical-resource-list.component.html',
  styleUrls: ['./physical-resource-list.component.scss']
})
export class PhysicalResourceListComponent implements OnInit {
  displayedColumns = [
    'code',
    'description',
    'type',
    'operationalCapacity',
    'status',
    'assignedAreaId',
    'actions'
  ];

  resources: PhysicalResourceDto[] = [];
  loading = signal(false);
  filter = signal('');
  filterType = signal<'all' | 'code' | 'description' | 'type' | 'status'>('all');

  private service = inject(PhysicalResourceService);
  private feedback = inject(FeedbackService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  ngOnInit(): void {
    this.load();
  }

  /** Load all physical resources */
  load(): void {
    this.loading.set(true);
    this.service.getAll().subscribe({
      next: (res) => {
        this.resources = res;
        this.loading.set(false);
      },
      error: (err) => {
        this.feedback.showError(err, 'Erro ao carregar recursos físicos.');
        this.loading.set(false);
      }
    });
  }

  /** Filtered resources for display */
  filteredResources(): PhysicalResourceDto[] {
    const q = this.filter().trim().toLowerCase();
    if (!q) return this.resources;

    switch (this.filterType()) {
      case 'code':
        return this.resources.filter(r => r.code.toLowerCase().includes(q));
      case 'description':
        return this.resources.filter(r => r.description.toLowerCase().includes(q));
      case 'type':
        return this.resources.filter(r => r.type.toLowerCase().includes(q));
      case 'status':
        return this.resources.filter(r => r.status.toLowerCase().includes(q));
      default:
        return this.resources.filter(r =>
          r.code.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.type.toLowerCase().includes(q) ||
          r.status.toLowerCase().includes(q)
        );
    }
  }

  /** Navigate to create */
  goCreate() {
    this.router.navigate(['/physical-resources/create']);
  }

  /** Navigate to edit */
  goEdit(id: string) {
    this.router.navigate(['/physical-resources/edit', id]);
  }

  /** Toggle active/inactive */
  toggleStatus(resource: PhysicalResourceDto) {
    this.service.toggleStatus(resource).subscribe({
      next: (updated) => {
        this.feedback.showSuccess(
          `Recurso ${updated.status === 'Active' ? 'ativado' : 'desativado'} com sucesso.`
        );
        this.load();
      },
      error: (err) => this.feedback.showError(err, 'Erro ao alterar o estado do recurso.')
    });
  }

}
