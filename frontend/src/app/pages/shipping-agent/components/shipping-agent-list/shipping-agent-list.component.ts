import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MaterialModule } from '../../../../../shared/material.module';
import { FeedbackService } from '../../../../../shared/services/feedback.service';
import { ConfirmDialogComponent } from '../../../../../shared/confirm-dialog/confirm-dialog.component';
import { ShippingAgentService, ShippingAgentDto } from '../../services/shippingg-agent.service';

@Component({
  selector: 'app-shipping-agent-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  templateUrl: './shipping-agent-list.component.html',
  styleUrls: ['./shipping-agent-list.component.scss']
})
export class ShippingAgentListComponent implements OnInit {
  displayedColumns = ['legalName', 'alternativeName', 'address', 'taxNumber', 'emails', 'active'];
  agents: ShippingAgentDto[] = [];

  loading = signal(false);
  filter = signal('');
  filterType = signal<'all' | 'legalName' | 'alternativeName'>('all');

  private service = inject(ShippingAgentService);
  private feedback = inject(FeedbackService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.service.getAll().subscribe({
      next: (res) => {
        this.agents = res;
        this.loading.set(false);
      },
      error: (err) => {
        this.feedback.showError(err, 'Erro ao carregar agentes.');
        this.loading.set(false);
      }
    });
  }

  filteredAgents(): ShippingAgentDto[] {
    const q = this.filter().trim().toLowerCase();
    if (!q) return this.agents;

    switch (this.filterType()) {
      case 'legalName':
        return this.agents.filter(a => a.legalName.toLowerCase().includes(q));
      case 'alternativeName':
        return this.agents.filter(a => a.alternativeName.toLowerCase().includes(q));
      default:
        return this.agents.filter(a =>
          a.legalName.toLowerCase().includes(q) ||
          a.alternativeName.toLowerCase().includes(q) ||
          a.taxNumber.toLowerCase().includes(q)
        );
    }
  }

  goCreate() {
    this.router.navigate(['/shipping-agents/create']);
  }


}
