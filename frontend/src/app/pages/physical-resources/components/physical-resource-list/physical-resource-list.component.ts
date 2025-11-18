import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MaterialModule } from '../../../../../shared/material.module';
import { PhysicalResourceService, PhysicalResourceDto } from '../../services/physical-resources.services';
import { FeedbackService } from '../../../../../shared/services/feedback.service';
import { ConfirmDialogComponent } from '../../../../../shared/confirm-dialog/confirm-dialog.component';
import { StorageAreaService, StorageAreaDTO } from '../../../storage-area/services/storage-area.service';


@Component({
  selector: 'app-physical-resource-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  templateUrl: './physical-resource-list.component.html',
  styleUrls: ['./physical-resource-list.component.scss']
})
export class PhysicalResourceListComponent implements OnInit {
  storageAreas: StorageAreaDTO[] = [];
  displayedColumns = [
  'code',
  'description',
  'type',
  'operationalCapacity',
  'setupTimeMinutes',
  'requiredQualifications',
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
  private storageService = inject(StorageAreaService);


  ngOnInit(): void {
  this.loading.set(true);

  // Load storage areas first
  this.storageService.getAll().subscribe({
    next: (areas) => {
      this.storageAreas = areas;
      this.load(); // Now load resources
    },
    error: (err) => {
      console.error(err);
      this.feedback.showError(err, 'Erro ao carregar áreas de armazenamento.');
      this.loading.set(false);
    }
  });
}


  load(): void {
  this.service.getAll().subscribe({
    next: (res) => {
      // Convert assignedAreaId (ID) → code
      this.resources = res.map(r => {
        const area = this.storageAreas.find(a => a.id === r.assignedAreaId);
        return {
          ...r,
          assignedAreaId: area ? area.code : ''   // Replace value
        };
      });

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
