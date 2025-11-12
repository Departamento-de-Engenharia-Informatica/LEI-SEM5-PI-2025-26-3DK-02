import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ShippingAgentService, ShippingAgentDto } from '../../services/shippingg-agent.service';
import { ShippingAgentRepresentativeService, ShippingAgentRepresentativeDto } from '../../../shipping-agent-representaive/shipping-agent-representative.service';

@Component({
  selector: 'app-shipping-agent-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    FormsModule
  ],
  templateUrl: './shipping-agent-list.component.html',
  styleUrls: ['./shipping-agent-list.component.scss']
})
export class ShippingAgentListComponent implements OnInit {
  agents: ShippingAgentDto[] = [];
  filteredAgents: ShippingAgentDto[] = [];
  representatives: ShippingAgentRepresentativeDto[] = [];
  displayedColumns = ['legalName', 'alternativeName', 'address', 'taxNumber', 'representatives'];
  filterType = 'all';
  searchQuery = '';

  constructor(
    private agentService: ShippingAgentService,
    private repService: ShippingAgentRepresentativeService
  ) {}

  ngOnInit(): void {
    this.agentService.getAll().subscribe({
      next: (agents) => {
        this.agents = agents;

        this.repService.getAll().subscribe({
          next: (reps) => {
            this.representatives = reps;
            this.filteredAgents = this.agents;
          },
          error: (err) => console.error('Error loading representatives:', err)
        });
      },
      error: (err) => console.error('Error loading agents:', err)
    });
  }

  getEmails(agent: ShippingAgentDto): string[] {
    return this.representatives
      .filter(r => agent.representativeIds?.includes(r.id || ''))
      .map(r => r.email);
  }

  applyFilter(): void {
    const q = this.searchQuery.toLowerCase();
    this.filteredAgents = this.agents.filter(a => {
      if (this.filterType === 'legalName') return a.legalName?.toLowerCase().includes(q);
      if (this.filterType === 'alternativeName') return a.alternativeName?.toLowerCase().includes(q);
      if (this.filterType === 'taxNumber') return a.taxNumber?.toLowerCase().includes(q);
      if (this.filterType === 'representative') {
        const emails = this.getEmails(a).join(' ').toLowerCase();
        return emails.includes(q);
      }
      return (
        a.legalName?.toLowerCase().includes(q) ||
        a.alternativeName?.toLowerCase().includes(q) ||
        a.taxNumber?.toLowerCase().includes(q)
      );
    });
  }
}
