import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip'; // Adicionado para funcionar os tooltips

import { IncidentTypeService } from '../../service/incident-type.service';
import { IncidentTypeDTO } from '../../models/incident-type.dto';

@Component({
  selector: 'app-incident-type-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './incident-type-list.component.html',
  styleUrls: ['./incident-type-list.component.scss']
})
export class IncidentTypeListComponent implements OnInit {

  private service = inject(IncidentTypeService);
  private router = inject(Router);

  loading = false;
  hierarchy: any[] = [];

  // Variável para controlar qual botão mostrar (Voltar ou Ver Hierarquia)
  isHierarchyMode = false;

  displayedColumns = ['code', 'name', 'severity', 'description', 'actions'];

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    this.isHierarchyMode = false; // Define que estamos em modo Lista

    this.service.getAll().subscribe({
      next: (data) => {
        this.hierarchy = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar tipos de incidente', err);
        this.loading = false;
      }
    });
  }

  loadHierarchy(): void {
    this.loading = true;
    this.isHierarchyMode = true; // Define que estamos em modo Hierarquia

    this.service.getHierarchy().subscribe({
      next: (data) => {
        this.hierarchy = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar hierarquia', err);
        this.loading = false;
      }
    });
  }

  createNew(): void {
    this.router.navigate(['/incident-types/create']);
  }

  edit(type: IncidentTypeDTO): void {
    this.router.navigate(['/incident-types/edit', type.domainId]);
  }

  deactivate(type: IncidentTypeDTO): void {
    if (!confirm(`Desativar "${type.name}"?`)) return;

    this.service.deactivate(type.domainId).subscribe({
      next: () => {
        alert('Tipo desativado com sucesso!');
        // Recarrega a lista correta dependendo de onde estamos
        if (this.isHierarchyMode) {
          this.loadHierarchy();
        } else {
          this.loadAll();
        }
      },
      error: (err) => {
        alert(err?.error?.error || 'Erro ao desativar tipo');
      }
    });
  }

  getSeverityColor(severity: string): string {
    switch(severity) {
      case 'Critical': return 'warn';
      case 'Major': return 'accent';
      case 'Minor': return 'primary';
      default: return '';
    }
  }
}
