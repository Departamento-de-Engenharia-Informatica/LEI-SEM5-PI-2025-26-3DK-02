import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../../../shared/material.module';
import { OperationPlanService } from '../../services/operation-plan.service';
import { FeedbackService } from '../../../../../shared/services/feedback.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-missing-plans',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './missing-plans.component.html',
  styleUrls: ['./missing-plans.component.scss']
})
export class MissingPlansComponent implements OnInit {
  private opService = inject(OperationPlanService);
  private feedback = inject(FeedbackService);

  loading = signal(false);
  missing = signal<MissingVvnDto[]>([]);

  groupedByDate = signal<Record<string, MissingVvnDto[]>>({});
  dates = signal<string[]>([]);

  ngOnInit(): void {
    this.loadMissing();
  }

  loadMissing() {
    this.loading.set(true);
    this.opService.getMissingVVNs().subscribe({
      next: (res: MissingVvnDto[] | null) => {
        const list: MissingVvnDto[] = res ?? [];
        this.missing.set(list);
        const map: Record<string, MissingVvnDto[]> = {};
        const dateList: string[] = [];
        list.forEach((v: MissingVvnDto) => {
          // derive date from eta
          const d = v.eta ? new Date(v.eta).toISOString().slice(0,10) : 'unknown';
          if (!map[d]) { map[d] = []; dateList.push(d); }
          map[d].push(v);
        });
        this.groupedByDate.set(map);
        this.dates.set(dateList);
        this.loading.set(false);
      },
      error: (err: any) => {
        this.loading.set(false);
        this.feedback.showError(err, 'Erro ao obter VVNs sem plano');
      }
    });
  }

  async regenerateForDate(date: string) {
    const confirmed = confirm(`AVISO: Regenerating plans for ${date} will overwrite any existing plans for that day. Continue?`);
    if (!confirmed) return;
    const alg = prompt('Enter algorithm id to use (e.g. heuristic_v1)', 'heuristic_v1') || 'heuristic_v1';

    this.loading.set(true);
    this.opService.regenerateForDate({ date, algorithmId: alg, authorId: 'operator', overwrite: true }).subscribe({
      next: (_res: any) => {
        this.feedback.showSuccess('Regeneration started/completed');
        this.loadMissing();
        this.loading.set(false);
      },
      error: (err: any) => {
        this.loading.set(false);
        this.feedback.showError(err, 'Erro ao regenerar planos');
      }
    });
  }
}

// Local DTO to avoid type-import issues
interface MissingVvnDto {
  id: string;
  eta: string;
  etd: string;
  vesselsDto?: any[];
  shippingAgentRepresentativeId?: string;
  status?: string;
  assignedDockId?: string;
}
