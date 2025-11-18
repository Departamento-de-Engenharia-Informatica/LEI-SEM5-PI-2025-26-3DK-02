import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MaterialModule } from '../../../../shared/material.module';
import { FeedbackService } from '../../../../shared/services/feedback.service';
import { ConfirmDialogComponent } from '../../../../shared/confirm-dialog/confirm-dialog.component';

import { StorageAreaService, StorageAreaDTO } from '../services/storage-area.service';
import { DockService, DockDTO } from '../../docks/services/dock.service'; 

@Component({
  selector: 'app-storage-area-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  templateUrl: './storage-area-list.component.html',
  styleUrls: ['./storage-area-list.component.scss']
})
export class StorageAreaListComponent implements OnInit {

  docks: DockDTO[] = [];
  areas: StorageAreaDTO[] = [];

  displayedColumns = [
    'code',
    'description',
    'type',
    'location',
    'maxCapacityTEU',
    'currentOccupancyTEU',
    'portScope',
    'servedDocks',
    'active',
    'actions'
  ];

  loading = signal(false);
  filter = signal('');
  filterType = signal<'all' | 'code' | 'location' | 'type'>('all');

  private storageService = inject(StorageAreaService);
  private feedback = inject(FeedbackService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private dockService = inject(DockService);

  ngOnInit(): void {
    this.loadDocks(() => this.loadAreas());
  }

  /** Load docks first (needed to display dock names) */
  loadDocks(onComplete?: () => void): void {
    this.dockService.getAll().subscribe({
      next: (res) => {
        this.docks = res;
        if (onComplete) onComplete();
      },
      error: (err) => console.error('Failed to load docks', err)
    });
  }

  /** Load storage areas after docks */
  loadAreas(): void {
    this.loading.set(true);
    this.storageService.getAll().subscribe({
      next: (res) => {
        this.areas = res;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.feedback.showError(err, 'Erro ao carregar áreas de armazenamento.');
      }
    });
  }

  /** Filtering logic */
  filteredAreas(): StorageAreaDTO[] {
    const q = this.filter().trim().toLowerCase();
    if (!q) return this.areas;

    switch (this.filterType()) {
      case 'code':
        return this.areas.filter(a => a.code.toLowerCase().includes(q));
      case 'location':
        return this.areas.filter(a => a.location.toLowerCase().includes(q));
      case 'type':
        return this.areas.filter(a => a.type.toLowerCase().includes(q));
      default:
        return this.areas.filter(a =>
          a.code.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q) ||
          a.type.toLowerCase().includes(q)
        );
    }
  }

  /** Convert dockId → dockName for display */
  getDockName(id: string): string {
    const d = this.docks.find(x => x.id === id);
    return d ? d.name : id;
  }

  goCreate() {
    this.router.navigate(['/storage-areas/create']);
  }

  goEdit(id: string) {
    this.router.navigate(['/storage-areas/edit', id ]);
  }

  toggleActive(id: string) {
    this.storageService.inactivate(id).subscribe({
      next: () => {
        this.feedback.showSuccess('Estado da área alterado com sucesso.');
        this.loadAreas();
      },
      error: (err) => this.feedback.showError(err, 'Erro ao alterar o estado da área.')
    });
  }

  deleteArea(id: string, code?: string) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Eliminar Área de Armazenamento',
        message: `Tem a certeza que pretende eliminar a área "${code}"?`
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;

      this.storageService.delete(id).subscribe({
        next: () => {
          this.feedback.showSuccess(`Área "${code}" eliminada com sucesso.`);
          this.loadAreas();
        },
        error: (err) => this.feedback.showError(err, 'Erro ao eliminar a área.')
      });
    });
  }
}
