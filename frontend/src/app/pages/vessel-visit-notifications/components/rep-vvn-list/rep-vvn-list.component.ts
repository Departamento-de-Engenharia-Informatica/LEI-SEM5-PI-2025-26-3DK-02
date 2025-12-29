import {
  Component,
  OnInit,
  inject,
  signal,
  computed
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MaterialModule } from '../../../../../shared/material.module';

import { VvnService } from '../../services/vvn.service';
import { VesselVisitNotificationDto } from '../../models/vvn.dto';
import { FeedbackService } from '../../../../../shared/services/feedback.service';
import { OperationPlanService } from '../../services/operation-plan.service';
import { Observable } from 'rxjs';

import {
  ShippingAgentRepresentativeService,
  ShippingAgentRepresentativeDto
} from '../../../shipping-agent/shipping-agent-representaive/shipping-agent-representative.service';

import { DockService, DockDTO } from '../../../docks/services/dock.service';

@Component({
  selector: 'app-vvn-list',
  standalone: true,
  imports: [CommonModule, MaterialModule, MatSlideToggleModule, FormsModule],
  templateUrl: './rep-vvn-list.component.html',
  styleUrls: ['./rep-vvn-list.component.scss']
})
export class VvnListComponent implements OnInit {

  private vvnService = inject(VvnService);
  private opService = inject(OperationPlanService);
  private repService = inject(ShippingAgentRepresentativeService);
  private dockService = inject(DockService);
  private router = inject(Router);
  private feedback = inject(FeedbackService);

  loading = signal(false);

  search = signal('');
  statusFilter = signal<'all' | string>('all');
  repFilter = signal<'all' | string>('all');
  // When true, show only VVNs without operation plan (calls API /missing)
  showMissingOnly = signal(false);

  vvns = signal<VesselVisitNotificationDto[]>([]);
  representatives = signal<ShippingAgentRepresentativeDto[]>([]);
  docks = signal<DockDTO[]>([]);

  repMap = signal<Record<string, string>>({});
  dockMap = signal<Record<string, string>>({});

  displayedColumns = [
    'vessel',
    'eta',
    'etd',
    'representative',
    'status',
    'dock',
    'actions'
  ];

  ngOnInit(): void {
    this.loadRepresentatives();
    this.loadDocks();
  }

  toggleShowMissing(val: boolean) {
    this.showMissingOnly.set(val);
    this.loadVvns();
  }

  // ============================
  // LOAD REPRESENTATIVES
  // ============================
  loadRepresentatives(): void {
    this.repService.getAll().subscribe({
      next: (reps) => {
        this.representatives.set(reps);

        const map: Record<string, string> = {};
        reps.forEach(r => {
          const key = r.id ?? r.citizenId ?? r.email;
          if (key) map[key] = r.email;
        });

        this.repMap.set(map);
        this.loadVvns();
      },
      error: (err) => {
        this.feedback.showError(err, 'Erro ao carregar representantes.');
      }
    });
  }

  // ============================
  // LOAD DOCKS
  // ============================
  loadDocks(): void {
    this.dockService.getAll().subscribe({
      next: (ds) => {
        this.docks.set(ds);

        const map: Record<string, string> = {};
        ds.forEach(d => {
          if (d.id) map[d.id] = d.name;
        });

        this.dockMap.set(map);
      }
    });
  }

  // ============================
  // LOAD VVNs
  // ============================
  loadVvns(): void {
    this.loading.set(true);

    const obs: Observable<any> = this.showMissingOnly() ? this.opService.getMissingVVNs() : this.vvnService.getAll();

    obs.subscribe({
      next: (res: any) => {
        // normalize types: both endpoints return objects with vesselsDto, eta, etd, id, etc.
        this.vvns.set(res ?? []);
        this.loading.set(false);
      },
      error: (err: any) => {
        this.loading.set(false);
        this.feedback.showError(err, 'Erro ao carregar VVN.');
      }
    });
  }

  // ============================
  // FILTER: Representatives with VVNs
  // ============================
  representativesWithVvns = computed(() => {
    const reps = this.representatives();
    const vvns = this.vvns();
    const usedIds = new Set(vvns.map(v => v.shippingAgentRepresentativeId));
    return reps.filter(r => r.id && usedIds.has(r.id));
  });

  // ============================
  // FINAL FILTERED LIST
  // ============================
  filteredVvns = computed(() => {
    const list = this.vvns();
    const text = this.search().toLowerCase();
    const status = this.statusFilter();
    const repEmail = this.repFilter();
    const repMap = this.repMap();

    return list.filter(vvn => {
      const repEmailReal = repMap[vvn.shippingAgentRepresentativeId] ?? '';

      const vessels = vvn.vesselsDto?.map(v => v.name.toLowerCase()) ?? [];

      const matchesText =
        vessels.some(n => n.includes(text)) ||
        repEmailReal.toLowerCase().includes(text) ||
        (vvn.status ?? '').toLowerCase().includes(text);

      const matchesStatus =
        status === 'all' || vvn.status === status;

      const matchesRep =
        repEmail === 'all' || repEmail === repEmailReal;

      return matchesText && matchesStatus && matchesRep;
    });
  });

  // ============================
  // ACTIONS
  // ============================
  createVvn(): void {
    this.router.navigate(['/vvn/create']);
  }

  editVvn(id: string): void {
    this.router.navigate(['/vvn/edit', id]);
  }
}
