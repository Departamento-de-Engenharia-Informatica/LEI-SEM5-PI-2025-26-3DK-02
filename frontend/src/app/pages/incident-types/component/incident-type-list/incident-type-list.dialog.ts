import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { MatTreeModule } from '@angular/material/tree';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


import { IncidentTypeDTO } from '../../service/incident-type.service';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTreeModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>Editar Tipo de Incidente</h2>

    <mat-dialog-content>
      <mat-form-field appearance="outline">
        <mat-label>Nome</mat-label>
        <input matInput [(ngModel)]="data.name" />
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Descrição</mat-label>
        <textarea matInput [(ngModel)]="data.description"></textarea>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Severidade</mat-label>
        <input matInput type="number" [(ngModel)]="data.severity" />
      </mat-form-field>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button mat-flat-button color="primary" (click)="dialogRef.close(data)">
        Guardar
      </button>
    </mat-dialog-actions>
  `
})
export class IncidentTypeEditDialog {
  constructor(
    public dialogRef: MatDialogRef<IncidentTypeEditDialog>,
    @Inject(MAT_DIALOG_DATA) public data: IncidentTypeDTO
  ) {}
}
