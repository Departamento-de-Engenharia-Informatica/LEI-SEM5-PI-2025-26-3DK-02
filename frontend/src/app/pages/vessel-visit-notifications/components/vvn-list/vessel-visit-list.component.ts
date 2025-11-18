import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../../../../shared/material.module'; // adjust path
import { FeedbackService } from '../../../../../shared/services/feedback.service';
import { VesselVisitNotificationService, VesselVisitNotificationDto } from '../../services/vessel-visit-notification.service';

@Component({
  selector: 'app-vessel-visit-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  templateUrl: './vessel-visit-list.component.html',
  styleUrls: ['./vessel-visit-list.component.scss']
})
export class VesselVisitListComponent implements OnInit {
  displayedColumns = ['eta', 'etd', 'vessels', 'status', 'representative', 'createdAt'];
  visits: VesselVisitNotificationDto[] = [];

  loading = signal(false);
  filter = signal('');
  filterType = signal<'all' | 'vessel' | 'status' | 'representative' | 'time'>('all');

  private service = inject(VesselVisitNotificationService);
  private feedback = inject(FeedbackService);
  private router = inject(Router);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.service.getAll().subscribe({
      next: (res) => {
        this.visits = res || [];
        this.loading.set(false);
      },
      error: (err) => {
        this.feedback.showError(err, 'Erro ao carregar Vessel Visit Notifications.');
        this.loading.set(false);
      }
    });
  }

  filtered(): VesselVisitNotificationDto[] {
    const q = this.filter().trim().toLowerCase();
    if (!q) return this.visits;

    switch (this.filterType()) {
      case 'vessel':
        return this.visits.filter(v =>
          (v.vesselsDto || []).some(x => (x.name || '').toLowerCase().includes(q) || (x.imo || '').includes(q))
        );
      case 'status':
        return this.visits.filter(v => (v.status || '').toLowerCase().includes(q));
      case 'representative':
        return this.visits.filter(v => (v.shippingAgentRepresentativeId || '').toLowerCase().includes(q));
      case 'time':
        return this.visits.filter(v => {
          const etaOk = v.eta && v.eta.toLowerCase().includes(q);
          const etdOk = v.etd && v.etd.toLowerCase().includes(q);
          return etaOk || etdOk;
        });
      default:
        return this.visits.filter(v =>
          (v.vesselsDto || []).some(x => (x.name || '').toLowerCase().includes(q)) ||
          (v.status || '').toLowerCase().includes(q) ||
          (v.shippingAgentRepresentativeId || '').toLowerCase().includes(q)
        );
    }
  }

  getVesselNames(v: any): string {
  if (!v.vesselsDto || !Array.isArray(v.vesselsDto)) return '-';
  return v.vesselsDto.map((x: any) => x.name).join(', ') || '-';
  }

  goCreate() { this.router.navigate(['/vvn/create']); }
  goDetails(id?: string) { if (id) this.router.navigate(['/vvn', id]); }
}
