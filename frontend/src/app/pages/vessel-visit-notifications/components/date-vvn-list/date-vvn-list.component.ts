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
import { VesselService, VesselDto } from '../../../vessel/services/vessel.service';

@Component({
  selector: 'app-vvn-list',
  standalone: true,
  imports: [CommonModule, MaterialModule, MatSlideToggleModule, FormsModule],
  templateUrl: './date-vvn-list.component.html',
  styleUrls: ['./date-vvn-list.component.scss']
})
export class VvnListComponent implements OnInit {

  private vvnService = inject(VvnService);
  private opService = inject(OperationPlanService);
  private repService = inject(ShippingAgentRepresentativeService);
  private dockService = inject(DockService);
  private vesselService = inject(VesselService);
  private router = inject(Router);
  private feedback = inject(FeedbackService);

  loading = signal(false);

  search = signal('');
  statusFilter = signal<'all' | string>('all');
  repFilter = signal<'all' | string>('all');
  vesselFilter = signal<'all' | string>('all');
  // When true, show only VVNs without operation plan (calls API /missing)
  showMissingOnly = signal(false);

  // date-range filters (ISO date strings: yyyy-mm-dd)
  startDate = signal<string | null>(null);
  endDate = signal<string | null>(null);

  vvns = signal<VesselVisitNotificationDto[]>([]);
  representatives = signal<ShippingAgentRepresentativeDto[]>([]);
  docks = signal<DockDTO[]>([]);
  vessels = signal<VesselDto[]>([]);

  repMap = signal<Record<string, string>>({});
  dockMap = signal<Record<string, string>>({});
  vesselMap = signal<Record<string, string>>({});

  displayedColumns = [
    'vessel',
    'eta',
    'etd',
    'representative',
    'status',
    'dock',
    'metrics',
    'actions'
  ];

  ngOnInit(): void {
    this.loadRepresentatives();
    this.loadDocks();
    this.loadVessels();
  }

  toggleShowMissing(val: boolean) {
    this.showMissingOnly.set(val);
    this.loadVvns();
  }

  // ============================
  // LOAD VESSELS
  // ============================
  loadVessels(): void {
    this.vesselService.getAll().subscribe({
      next: (vs) => {
        this.vessels.set(vs || []);
        const map: Record<string, string> = {};
        vs.forEach(v => { if (v.id) map[v.id] = v.name; });
        this.vesselMap.set(map);
      },
      error: (err) => {
        // non-fatal
        console.warn('Failed to load vessels', err);
      }
    });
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
  // LOAD VVNs (with filters)
  // ============================
  loadVvns(): void {
    this.loading.set(true);

    const start = this.startDate();
    const end = this.endDate();
    const vesselId = this.vesselFilter();

    let obs: Observable<any>;

    if (this.showMissingOnly()) {
      // op service supports optional start/end
      obs = this.opService.getMissingVVNs(start ?? undefined, end ?? undefined);
    } else if (start && end) {
      obs = this.vvnService.getByTimeFrame(start, end);
    } else if (vesselId && vesselId !== 'all') {
      obs = this.vvnService.getByVesselId(vesselId);
    } else if (this.statusFilter() && this.statusFilter() !== 'all') {
      obs = this.vvnService.getByStatus(this.statusFilter());
    } else {
      obs = this.vvnService.getAll();
    }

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
  // METRICS: compute simple metrics when possible
  // ============================
  computeMetrics(vvn: VesselVisitNotificationDto) {
    // Turnaround: difference between eta and etd (hours)
    const fmt = (n: number | null) => (n === null || isNaN(n) ? '—' : `${n.toFixed(1)} h`);

    let turnaround: number | null = null;
    try {
      if (vvn.eta && vvn.etd) {
        const a = new Date(vvn.eta);
        const b = new Date(vvn.etd);
        const diff = (b.getTime() - a.getTime()) / (1000 * 60 * 60);
        turnaround = Number.isFinite(diff) ? diff : null;
      }
    } catch { turnaround = null; }

    // berth occupancy: sum of processingTime in manifests (assumed minutes or hours? assume hours if >0)
    let berthOccupancy: number | null = null;
    try {
      const manifests = (vvn as any).containersInfo ?? (vvn as any).containersInfo;
      if (Array.isArray(manifests) && manifests.length) {
        // processingTime might be in minutes; we attempt to treat as hours if large.
        const total = manifests.reduce((s: number, m: any) => s + (m.processingTime ?? 0), 0);
        berthOccupancy = total || null;
      }
    } catch { berthOccupancy = null; }

    // waiting time for berthing: not available in DTO => N/A
    const waiting = '—';

    // delays: compare eta/etd with actuals if present
    let arrivalDelay: number | null = null;
    let departureDelay: number | null = null;
    try {
      const actualArr = (vvn as any).actualArrival;
      const actualDep = (vvn as any).actualDeparture;
      if (actualArr && vvn.eta) {
        const exp = new Date(vvn.eta);
        const act = new Date(actualArr);
        const diff = (act.getTime() - exp.getTime()) / (1000 * 60 * 60);
        arrivalDelay = Number.isFinite(diff) ? diff : null;
      }
      if (actualDep && vvn.etd) {
        const exp = new Date(vvn.etd);
        const act = new Date(actualDep);
        const diff = (act.getTime() - exp.getTime()) / (1000 * 60 * 60);
        departureDelay = Number.isFinite(diff) ? diff : null;
      }
    } catch { arrivalDelay = departureDelay = null; }

    return {
      turnaround: fmt(turnaround),
      berthOccupancy: fmt(berthOccupancy),
      waiting,
      arrivalDelay: arrivalDelay === null ? '—' : `${arrivalDelay.toFixed(1)} h`,
      departureDelay: departureDelay === null ? '—' : `${departureDelay.toFixed(1)} h`,
      summary: `Turnaround: ${fmt(turnaround)} · Berth: ${fmt(berthOccupancy)} · ArrDelay: ${arrivalDelay===null?'—':arrivalDelay.toFixed(1)+' h'}`
    };
  }

  // ============================
  // FINAL FILTERED LIST (client-side filters)
  // ============================
  filteredVvns = computed(() => {
    const list = this.vvns();
    const text = this.search().toLowerCase();
    const status = this.statusFilter();
    const repEmail = this.repFilter();
    const repMap = this.repMap();
    const vesselFilter = this.vesselFilter();

    const start = this.startDate() ? new Date(this.startDate()!) : null;
    const end = this.endDate() ? new Date(this.endDate()!) : null;

    return list.filter(vvn => {
      const repEmailReal = repMap[vvn.shippingAgentRepresentativeId] ?? '';

      const vessels = vvn.vesselsDto?.map(v => v.name.toLowerCase()) ?? [];

      const matchesText =
        vessels.some(n => n.includes(text)) ||
        repEmailReal.toLowerCase().includes(text) ||
        (vvn.status ?? '').toLowerCase().includes(text);

      const matchesStatus = status === 'all' || vvn.status === status;

      const matchesRep = repEmail === 'all' || repEmail === repEmailReal;

      const matchesVessel = vesselFilter === 'all' || (vvn.vesselsDto?.some(v => v.id === vesselFilter));

      let matchesDate = true;
      if (start || end) {
        try {
          const eta = vvn.eta ? new Date(vvn.eta) : null;
          if (eta) {
            if (start && eta < start) matchesDate = false;
            if (end && eta > end) matchesDate = false;
          }
        } catch { matchesDate = true; }
      }

      return matchesText && matchesStatus && matchesRep && matchesVessel && matchesDate;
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
