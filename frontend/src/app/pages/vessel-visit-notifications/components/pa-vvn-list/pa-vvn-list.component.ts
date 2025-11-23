import {
  Component,
  OnInit,
  inject,
  signal,
  computed
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../../../shared/material.module';
import { FormsModule } from '@angular/forms';

import { VvnService } from '../../services/vvn.service';
import { VesselVisitNotificationDto } from '../../models/vvn.dto';

import {
  ShippingAgentRepresentativeService,
  ShippingAgentRepresentativeDto
} from '../../../shipping-agent/shipping-agent-representaive/shipping-agent-representative.service';

import { DockService, DockDTO } from '../../../docks/services/dock.service';

import { FeedbackService } from '../../../../../shared/services/feedback.service';
import { AuthService } from '../../../../auth.service';
import { finalize } from 'rxjs/operators';
import { MatProgressBarModule } from '@angular/material/progress-bar';


@Component({
  selector: 'app-pa-vvn-list',
  standalone: true,
  imports: [
  CommonModule,
  MaterialModule,
  FormsModule,
  MatProgressBarModule
],
  templateUrl: './pa-vvn-list.component.html',
  styleUrls: ['./pa-vvn-list.component.scss']
})
export class PaVvnListComponent implements OnInit {

  private vvnService = inject(VvnService);
  private repService = inject(ShippingAgentRepresentativeService);
  private dockService = inject(DockService);
  private feedback = inject(FeedbackService);
  private auth = inject(AuthService);

  // =====================================================
  // STATE SIGNALS
  // =====================================================
  loading = signal(false);

  search = signal('');
  statusFilter = signal<'all' | string>('all');
  repFilter = signal<'all' | string>('all');

  vvns = signal<VesselVisitNotificationDto[]>([]);
  representatives = signal<ShippingAgentRepresentativeDto[]>([]);
  docks = signal<DockDTO[]>([]);

  repMap = signal<Record<string, string>>({});
  dockMap = signal<Record<string, string>>({});

  // =====================================================
  // MODELS FOR NG-MODEL
  // =====================================================
  searchModel = '';
  statusFilterModel: 'all' | string = 'all';
  repFilterModel: 'all' | string = 'all';

  displayedColumns = [
    'vessel',
    'eta',
    'etd',
    'representative',
    'status',
    'dock',
    'actions'
  ];

  // =====================================================
  // HELPERS
  // =====================================================
  normalize(status: string | undefined | null): string {
    return (status || '').toLowerCase().replace(/\s+/g, '');
  }

  isAuthorized = computed(() => {
    const role = this.normalize(this.auth.getRole());
    return role === 'portofficer' || role === 'admin';
  });

  // =====================================================
  // INIT
  // =====================================================
  ngOnInit(): void {

    if (typeof window === 'undefined') return;

    if (!this.isAuthorized()) {
      this.feedback.showError(null, 'Acesso restrito a Port Officers e Administradores.');
      return;
    }

    this.loadRepresentatives();
    this.loadDocks();
  }

  // =====================================================
  // LOAD REPRESENTATIVES
  // =====================================================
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
      error: (err) => this.feedback.showError(err, 'Erro ao carregar representantes.')
    });
  }

  // =====================================================
  // LOAD DOCKS
  // =====================================================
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

  // =====================================================
  // LOAD VVNs
  // =====================================================
  loadVvns(): void {
    this.loading.set(true);

    this.vvnService.getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (res) => {
          this.vvns.set(res ?? []);
        },
        error: (err) => this.feedback.showError(err, 'Erro ao carregar VVN.')
      });
  }

  // =====================================================
  // REPRESENTATIVES USED IN AT LEAST ONE VVN
  // =====================================================
  representativesWithVvns = computed(() => {
    const reps = this.representatives();
    const vvns = this.vvns();
    const usedIds = new Set(vvns.map(v => v.shippingAgentRepresentativeId));
    return reps.filter(r => r.id && usedIds.has(r.id));
  });

  // =====================================================
  // FINAL FILTERED LIST
  // =====================================================
  filteredVvns = computed(() => {
    const list = this.vvns();
    const text = this.search().toLowerCase();
    const status = this.normalize(this.statusFilter());
    const repEmail = this.repFilter();
    const repMap = this.repMap();

    return list.filter(vvn => {
      const normalizedStatus = this.normalize(vvn.status);
      const repEmailReal = repMap[vvn.shippingAgentRepresentativeId] ?? '';
      const vessels = vvn.vesselsDto?.map(v => v.name.toLowerCase()) ?? [];

      const matchesText =
        vessels.some(n => n.includes(text)) ||
        repEmailReal.toLowerCase().includes(text) ||
        normalizedStatus.includes(text);

      const matchesStatus =
        status === 'all' ||
        normalizedStatus === status;

      const matchesRep =
        repEmail === 'all' ||
        repEmail === repEmailReal;

      return matchesText && matchesStatus && matchesRep;
    });
  });

  // =====================================================
  // UI → TS Sync
  // =====================================================
  onSearchChange() {
    this.search.set(this.searchModel);
  }

  onStatusChange() {
    this.statusFilter.set(this.statusFilterModel);
  }

  onRepFilterChange() {
    this.repFilter.set(this.repFilterModel);
  }

  // =====================================================
  // APPROVE
  // =====================================================
  approve(vvn: VesselVisitNotificationDto) {
    if (this.normalize(vvn.status) !== 'submitted') {
      this.feedback.showError(null, 'Só pode aprovar VVNs em estado "Submitted".');
      return;
    }

    const dock = prompt('Atribuir cais:');
    if (!dock) return;

    const officerId = this.auth.email!;

    this.loading.set(true);

    this.vvnService.approve(vvn.id, { officerId, assignedDock: dock })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.feedback.showSuccess('VVN aprovada.');
          this.loadVvns();
        },
        error: (err) => this.feedback.showError(err, 'Erro ao aprovar.')
      });
  }

  // =====================================================
  // REJECT
  // =====================================================
  reject(vvn: VesselVisitNotificationDto) {
    if (this.normalize(vvn.status) !== 'submitted') {
      this.feedback.showError(null, 'Só pode rejeitar VVNs em estado "Submitted".');
      return;
    }

    const reason = prompt('Motivo da rejeição:');
    if (!reason) return;

    const officerId = this.auth.email!;

    this.loading.set(true);

    this.vvnService.reject(vvn.id, { officerId, reason })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.feedback.showSuccess('VVN rejeitada.');
          this.loadVvns();
        },
        error: (err) => this.feedback.showError(err, 'Erro ao rejeitar.')
      });
  }

  // =====================================================
  // HELPERS
  // =====================================================
  getDockName(id?: string): string {
    return id ? (this.dockMap()[id] ?? id) : '';
  }

  getRepEmail(id?: string): string {
    return id ? (this.repMap()[id] ?? id) : '';
  }

  updateSearch(value: string) {
  this.searchModel = value;
  this.search.set(value);
}

updateStatus(value: string) {
  this.statusFilterModel = value;
  this.statusFilter.set(value);
}

updateRep(value: string) {
  this.repFilterModel = value;
  this.repFilter.set(value);
}

}
