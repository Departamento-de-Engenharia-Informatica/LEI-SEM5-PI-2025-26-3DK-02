/*import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DockService } from '../../services/dock.service';
import { MaterialModule } from '../../../../shared/material.module';
import { FeedbackService } from '../../../../shared/services/feedback.service';

@Component({
  selector: 'app-dock-details',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './dock-details.component.html',
  styleUrls: ['./dock-details.component.scss']
})
export class DockDetailsComponent implements OnInit {
  dock: any = null;
  loading = false;
  id: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private dockService: DockService,
    private feedback: FeedbackService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) this.load();
  }

  load() {
    if (!this.id) return;
    this.loading = true;
    this.dockService.getById(this.id).subscribe({
      next: (d) => {
        this.dock = d;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showError(err, 'Erro ao carregar detalhes da doca.');
      }
    });
  }

  goEdit() {
    if (this.id) this.router.navigate(['/docks/edit', this.id]);
  }

  deleteDock() {
    if (!this.id) return;
    if (!confirm('Tem a certeza que pretende eliminar esta doca?')) return;
    this.dockService.delete(this.id).subscribe({
      next: () => {
        this.feedback.showSuccess('Doca eliminada com sucesso.');
        this.router.navigate(['/docks']);
      },
      error: (err) => {
        this.feedback.showError(err, 'Erro ao eliminar a doca.');
      }
    });
  }
}*/
