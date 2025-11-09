import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DockService, DockDTO } from '../../services/dock.service';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MaterialModule } from '../../../../shared/material.module';
import { FeedbackService } from '../../../../shared/services/feedback.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dock-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MaterialModule,
    MatTableModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatPaginatorModule,
    MatSortModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './dock-list.component.html',
  styleUrls: ['./dock-list.component.scss']
})
export class DockListComponent implements OnInit {
  displayedColumns = ['name', 'location', 'length', 'depth', 'maxDraft', 'STSCranes', 'active', 'actions'];
  docks: DockDTO[] = [];
  loading = signal(false);
  filter = signal('');

  constructor(
    private dockService: DockService,
    private feedback: FeedbackService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.dockService.getAll().subscribe({
      next: (res) => {
        this.docks = res;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        // interceptor já mostrou snackbar, só logamos
        console.error(err);
      }
    });
  }

  applyFilter(): DockDTO[] {
    const q = this.filter().trim().toLowerCase();
    if (!q) return this.docks;
    return this.docks.filter(d =>
      d.name.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q) ||
      d.vesselTypes.some(vt => vt.toLowerCase().includes(q))
    );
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
      error: (err) => {
        // interceptor/feedback já tratou a maior parte dos erros
        console.error(err);
      }
    });
  }
}
