import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';

import { OperationPlanService } from '../../services/operation-plan.service';
import { OperationPlanDTO, UpdateOperationPlanDTO } from '../../models/operation-plan.dto';

@Component({
  selector: 'app-operation-plan-edit',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>Editar Plano de Operação</h2>

    <mat-dialog-content>
      <form [formGroup]="form">

        <div class="row">
          <mat-form-field appearance="outline">
            <mat-label>Data</mat-label>
            <input matInput formControlName="date" type="date">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Delay Total</mat-label>
            <input matInput type="number" formControlName="totalDelay">
          </mat-form-field>
        </div>

        <h3>Operações</h3>
        <div formArrayName="operations">
          <div *ngFor="let op of operations.controls; let i=index" [formGroupName]="i" class="op-row">

            <mat-form-field appearance="outline" class="small">
              <mat-label>Doca</mat-label>
              <input matInput formControlName="dock">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Navio</mat-label>
              <input matInput formControlName="vesselName">
            </mat-form-field>

            <mat-form-field appearance="outline" class="tiny">
              <mat-label>Início</mat-label>
              <input matInput type="number" formControlName="startTime">
            </mat-form-field>

            <mat-form-field appearance="outline" class="tiny">
              <mat-label>Fim</mat-label>
              <input matInput type="number" formControlName="endTime">
            </mat-form-field>

             <mat-form-field appearance="outline" class="tiny">
              <mat-label>Gruas</mat-label>
              <input matInput type="number" formControlName="cranesUsed">
            </mat-form-field>

            <button mat-icon-button color="warn" (click)="removeOp(i)">
              <mat-icon>delete</mat-icon>
            </button>
          </div>
        </div>

        <button mat-stroked-button (click)="addOp()">
          <mat-icon>add</mat-icon> Adicionar Operação
        </button>

        <br><br>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Motivo da Alteração (Obrigatório)</mat-label>
          <textarea matInput formControlName="changeReason" rows="2" placeholder="Ex: Atraso na chegada do navio"></textarea>
          <mat-error *ngIf="form.get('changeReason')?.hasError('required')">
            O motivo é obrigatório para auditoria.
          </mat-error>
        </mat-form-field>

      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button mat-flat-button color="primary" (click)="save()" [disabled]="form.invalid || loading">
        Guardar Alterações
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .row { display: flex; gap: 10px; }
    .op-row { display: flex; gap: 5px; align-items: center; margin-bottom: 5px; }
    .full-width { width: 100%; }
    .small { width: 80px; }
    .tiny { width: 70px; }
  `]
})
export class OperationPlanEditDialog {
  private fb = inject(FormBuilder);
  private service = inject(OperationPlanService);
  private snackBar = inject(MatSnackBar);
  public dialogRef = inject(MatDialogRef<OperationPlanEditDialog>);

  loading = false;
  form: FormGroup;
  planId: string;

  constructor(@Inject(MAT_DIALOG_DATA) public data: OperationPlanDTO) {
    this.planId = data.domainId;

    this.form = this.fb.group({
      date: [data.date, Validators.required],
      totalDelay: [data.totalDelay, [Validators.required, Validators.min(0)]],
      algorithm: [data.algorithm],
      changeReason: ['', Validators.required], // REQUIRED
      operations: this.fb.array([])
    });

    // Popula o FormArray com as operações existentes
    if (data.operations) {
      data.operations.forEach(op => {
        this.addOp(op);
      });
    }
  }

  get operations() {
    return this.form.get('operations') as FormArray;
  }

  addOp(data?: any) {
    const op = this.fb.group({
      dock: [data?.dock || '', Validators.required],
      vesselName: [data?.vesselName || '', Validators.required],
      startTime: [data?.startTime || 0, Validators.required],
      endTime: [data?.endTime || 0, Validators.required],
      cranesUsed: [data?.cranesUsed || 1, Validators.required]
    });
    this.operations.push(op);
  }

  removeOp(index: number) {
    this.operations.removeAt(index);
  }

  save() {
    if (this.form.invalid) return;

    this.loading = true;
    const formVal = this.form.value;

    const payload: UpdateOperationPlanDTO = {
      date: formVal.date,
      totalDelay: formVal.totalDelay,
      algorithm: formVal.algorithm,
      changeReason: formVal.changeReason, // Vai para o backend
      operations: formVal.operations,
      updatedBy: 'AdminUser' // Podes ir buscar ao localStorage
    };

    this.service.update(this.planId, payload).subscribe({
      next: () => {
        this.snackBar.open('Plano atualizado!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        const msg = err.error?.error || 'Erro ao atualizar';
        this.snackBar.open(msg, 'Fechar', { duration: 5000 });
      }
    });
  }
}
