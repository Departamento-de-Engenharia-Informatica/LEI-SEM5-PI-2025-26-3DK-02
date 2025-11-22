import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MaterialModule } from '../../../../../shared/material.module';

import { VvnService } from '../../services/vvn.service';
import { VesselVisitNotificationDto } from '../../models/vvn.dto';
import { FeedbackService } from '../../../../../shared/services/feedback.service';

import { PersonInfoService, PersonInfoDto } from '../../../person-info.service';
import { ShippingAgentRepresentativeService, ShippingAgentRepresentativeDto } from '../../../shipping-agent/shipping-agent-representaive/shipping-agent-representative.service';
import { DockService, DockDTO } from '../../../docks/services/dock.service';

@Component({
  selector: 'app-vvn-view',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './vvn-view.component.html',
  styleUrls: ['./vvn-view.component.scss']
})
export class VvnViewComponent implements OnInit {
  loading = false;
  error = '';
  vvnId = '';
  vvn?: VesselVisitNotificationDto;

  // lookups
  persons: PersonInfoDto[] = [];
  reps: ShippingAgentRepresentativeDto[] = [];
  docks: DockDTO[] = [];

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private vvnService = inject(VvnService);
  private personService = inject(PersonInfoService);
  private repService = inject(ShippingAgentRepresentativeService);
  private dockService = inject(DockService);
  private feedback = inject(FeedbackService);

  ngOnInit(): void {
    this.vvnId = this.route.snapshot.paramMap.get('id') || '';
    this.loadLookups();
    if (this.vvnId) this.loadVvn();
  }

  private loadLookups(): void {
    this.personService.getAll().subscribe({ next: p => (this.persons = p), error: (e) => console.warn(e) });
    this.repService.getAll().subscribe({ next: r => (this.reps = r), error: (e) => console.warn(e) });
    this.dockService.getAll().subscribe({ next: d => (this.docks = d), error: (e) => console.warn(e) });
  }

  private loadVvn(): void {
    this.loading = true;
    this.vvnService.getById(this.vvnId).subscribe({
      next: v => {
        this.vvn = v;
        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.error = 'Erro ao carregar VVN.';
        this.feedback.showError(err, 'Erro ao carregar VVN.');
        // optional: navigate back after error
      }
    });
  }

  getPersonNameByCitizenId(cid?: string): string {
  if (!cid) return '—';
  const p = this.persons.find(x => x.citizenId === cid);
  return p ? p.name : cid;
}

getPersonByCitizenId(cid?: string) {
  return this.persons.find(x => x.citizenId === cid);
}

  getRepEmailById(id?: string): string {
    if (!id) return '—';
    const r = this.reps.find(x => x.id === id);
    return r ? (r.email || r.name) : id;
  }

  getDockNameById(id?: string): string {
    if (!id) return '—';
    const d = this.docks.find(x => x.id === id);
    return d ? d.name : id;
  }

  goBack(): void {
    this.router.navigate(['/vvn']);
  }

  goEdit(): void {
    if (this.vvn && this.vvn.id && this.vvn.status === 'in progress') {
      this.router.navigate(['/vvn/edit', this.vvn.id]);
    }
  }
}
