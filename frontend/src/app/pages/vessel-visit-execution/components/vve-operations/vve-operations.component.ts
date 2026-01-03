// src/app/components/vve-operations/vve-operations.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
// Material Modules
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { VveService } from '../../services/vve.service';
import { VesselVisitExecutionDto, ExecutedOperationDto } from '../../models/vve.dto';

@Component({
  selector: 'app-vve-operations',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  templateUrl: './vve-operations.component.html',
  styleUrls: ['./vve-operations.component.scss']
})
export class VveOperationsComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private vveService = inject(VveService);
  private snackBar = inject(MatSnackBar);

  vveId: string | null = null;
  vveData: VesselVisitExecutionDto | null = null;

  dataSource = new MatTableDataSource<ExecutedOperationDto>();

  displayedColumns: string[] = [
    'plannedOperationId',
    'dock',
    'status',
    'plannedTime',
    'actualTime',
    'actions'
  ];

  ngOnInit() {
    this.vveId = this.route.snapshot.paramMap.get('id');
    if (this.vveId) {
      this.loadData();
    }
  }

  loadData() {
    if (!this.vveId) return;

    this.vveService.getById(this.vveId).subscribe({
      next: (data) => {
        if (data) {
          this.vveData = data;
          this.dataSource.data = data.executedOperations || [];
        } else {
          this.showError('VVE não encontrado.');
        }
      },
      error: (err) => {
        console.error(err);
        this.showError('Erro ao carregar dados.');
      }
    });
  }

  onStart(op: ExecutedOperationDto) {
    const timeStr = prompt(`Iniciar Operação ${op.plannedOperationId}\nInsira a hora de início (ex: 8.5):`, op.plannedStartTime.toString());
    if (timeStr === null) return; // Cancelado

    const cranesStr = prompt('Número de Grúas:', op.cranesUsed.toString());
    if (cranesStr === null) return;

    const body = {
      actualStartTime: parseFloat(timeStr),
      cranesUsed: parseInt(cranesStr || '0'),
      operatorId: 'operator-web-user' // Simulado
    };

    if (isNaN(body.actualStartTime)) {
      this.showError('Hora inválida!');
      return;
    }

    if (this.vveId) {
      this.vveService.startOperation(this.vveId, op.domainId, body).subscribe({
        next: () => {
          this.showSuccess('Operação INICIADA com sucesso!');
          this.loadData(); // Atualiza a tabela
        },
        error: (err) => this.showError('Erro: ' + (err.error?.error || 'Falha ao iniciar'))
      });
    }
  }

  onComplete(op: ExecutedOperationDto) {
    const defaultEnd = op.actualStartTime ? (op.actualStartTime + 1).toString() : op.plannedEndTime.toString();

    const timeStr = prompt(`Completar Operação ${op.plannedOperationId}\nInsira a hora de fim (ex: 12.5):`, defaultEnd);
    if (timeStr === null) return;

    const cranesStr = prompt('Número de Grúas:', op.cranesUsed.toString());
    if (cranesStr === null) return;

    const body = {
      actualEndTime: parseFloat(timeStr),
      cranesUsed: parseInt(cranesStr || '0'),
      operatorId: 'operator-web-user'
    };

    if (isNaN(body.actualEndTime)) {
      this.showError('Hora inválida!');
      return;
    }

    if (this.vveId) {
      this.vveService.completeOperation(this.vveId, op.domainId, body).subscribe({
        next: () => {
          this.showSuccess('Operação COMPLETADA com sucesso!');
          this.loadData();
        },
        error: (err) => this.showError('Erro: ' + (err.error?.error || 'Falha ao completar'))
      });
    }
  }


  // ADICIONAR ESTA FUNÇÃO:
  onEdit(op: ExecutedOperationDto) {
    // 1. Pedir Nova Hora de Início
    const newStartStr = prompt('Editar Hora de Início:', op.actualStartTime?.toString() || op.plannedStartTime.toString());
    if (newStartStr === null) return; // Cancelou

    // 2. Pedir Nova Hora de Fim (apenas se já tiver terminado ou se quiser definir agora)
    let newEndStr = null;
    if (op.status === 'completed' || op.actualEndTime) {
      newEndStr = prompt('Editar Hora de Fim:', op.actualEndTime?.toString() || '');
      if (newEndStr === null) return;
    }

    // 3. Pedir Grúas
    const newCranesStr = prompt('Editar Nº Grúas:', op.cranesUsed.toString());
    if (newCranesStr === null) return;

    // Construir o objeto de atualização
    const updates: any = {
      operatorId: 'operator-editor', // Simulado
      cranesUsed: parseInt(newCranesStr)
    };

    if (newStartStr) updates.actualStartTime = parseFloat(newStartStr);
    if (newEndStr) updates.actualEndTime = parseFloat(newEndStr);

    // Enviar para o Backend
    if (this.vveId) {
      this.vveService.updateOperation(this.vveId, op.domainId, updates).subscribe({
        next: () => {
          this.showSuccess('Dados atualizados com sucesso!');
          this.loadData(); // Recarrega a tabela para ver as mudanças
        },
        error: (err: any) => this.showError('Erro ao atualizar: ' + (err.error?.error || 'Unknown'))
      });
    }
  }
  private showSuccess(msg: string) {
    this.snackBar.open(msg, 'OK', { duration: 3000, panelClass: ['mat-toolbar', 'mat-primary'] });
  }

  private showError(msg: string) {
    this.snackBar.open(msg, 'Fechar', { duration: 5000, panelClass: ['mat-toolbar', 'mat-warn'] });
  }
}
