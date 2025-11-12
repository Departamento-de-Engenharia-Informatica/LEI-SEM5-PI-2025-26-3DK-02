import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { DockService, DockDTO } from '../../../docks/services/dock.service';
import { VesselTypeService, VesselTypeDTO } from '../../../vessel-types/services/vessel-types.service';
import { MaterialModule } from '../../../../shared/material.module';
import { FeedbackService } from '../../../../shared/services/feedback.service';
import { ConfirmDialogComponent } from '../../../../../src/shared/confirm-dialog/confirm-dialog.component';


@Component({
  selector: 'app-dock-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  templateUrl: './dock-list.component.html',
  styleUrls: ['./dock-list.component.scss']
})
export class DockListComponent implements OnInit {
  displayedColumns = [
  'name',
  'location',
  'length',
  'depth',
  'maxDraft',
  'vesselTypes',
  'stsCranes',
  'active',
  'actions'
];
  
  docks: DockDTO[] = [];
  vesselTypes: VesselTypeDTO[] = [];

  loading = signal(false);
  filter = signal('');
  filterType = signal<'all' | 'name' | 'location' | 'vesselType'>('all');

  private dockService = inject(DockService);
  private vesselTypeService = inject(VesselTypeService);
  private feedback = inject(FeedbackService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);

    // Load docks and vessel types together
    this.dockService.getAll().subscribe({
      next: (res) => {
        this.docks = res;
        this.vesselTypeService.getAll().subscribe({
          next: (vts) => {
            this.vesselTypes = vts;
            this.loading.set(false);
          },
          error: () => this.loading.set(false)
        });
      },
      error: (err) => {
        this.loading.set(false);
        this.feedback.showError(err, 'Erro ao carregar as docas.');
      }
    });
  }

  filteredDocks(): DockDTO[] {
    const q = this.filter().trim().toLowerCase();
    if (!q) return this.docks;

    switch (this.filterType()) {
      case 'name':
        return this.docks.filter(d => d.name.toLowerCase().includes(q));
      case 'location':
        return this.docks.filter(d => d.location.toLowerCase().includes(q));
      case 'vesselType':
        return this.docks.filter(d =>
          d.vesselTypes.some(vtId =>
            this.getVesselTypeName(vtId).toLowerCase().includes(q)
          )
        );
      default:
        return this.docks.filter(d =>
          d.name.toLowerCase().includes(q) ||
          d.location.toLowerCase().includes(q) ||
          d.vesselTypes.some(vtId =>
            this.getVesselTypeName(vtId).toLowerCase().includes(q)
          )
        );
    }
  }

  getVesselTypeNames(dock: DockDTO): string {
    if (!dock.vesselTypes?.length) return '-';
    return dock.vesselTypes
      .map(id => this.getVesselTypeName(id))
      .filter(name => !!name)
      .join(', ');
  }

  getVesselTypeName(id: string): string {
    const vt = this.vesselTypes.find(v => v.id === id);
    return vt ? vt.name : '';
  }

  goCreate() {
    this.router.navigate(['/docks/create']);
  }

  goEdit(id: string) {
    this.router.navigate(['/docks/edit', id]);
  }

  goDetails(id: string) {
    this.router.navigate(['/docks', id]);
  }

  toggleStatus(id: string) {
    this.dockService.changeStatus(id).subscribe({
      next: () => {
        this.feedback.showSuccess('Estado da doca alterado com sucesso.');
        this.load();
      },
      error: (err) => this.feedback.showError(err, 'Erro ao alterar estado da doca.')
    });
  }

  deleteDock(id: string, name?: string) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Eliminar Doca',
        message: `Tem a certeza que pretende eliminar a doca "${name}"?`
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;
      this.dockService.delete(id).subscribe({
        next: () => {
          this.feedback.showSuccess(`Doca "${name}" eliminada com sucesso.`);
          this.load();
        },
        error: (err) => this.feedback.showError(err, 'Erro ao eliminar a doca.')
      });
    });
  }
}
