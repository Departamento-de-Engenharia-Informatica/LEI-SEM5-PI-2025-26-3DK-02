import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-vve-complete-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule, FormsModule],
  templateUrl: './vve-complete-dialog.component.html'
})
export class VveCompleteDialogComponent {
  // use safe inject patterns
  private dialogRef = inject(MatDialogRef) as MatDialogRef<VveCompleteDialogComponent>;
  data = inject(MAT_DIALOG_DATA) as any;

  // local model
  actualUnberthTime: Date | null = null;
  actualPortDepartureTime: Date | null = null;
  operatorId: string = '';

  constructor() {
    // If the VVE already has values, prefill
    const vve = this.data?.vve;
    if (vve) {
      this.actualUnberthTime = vve.actualUnberthTime ? new Date(vve.actualUnberthTime) : null;
      this.actualPortDepartureTime = vve.actualPortDepartureTime ? new Date(vve.actualPortDepartureTime) : null;
    }
  }

  confirm() {
    if (!this.actualUnberthTime || !this.actualPortDepartureTime) return;
    this.dialogRef.close({
      actualUnberthTime: this.actualUnberthTime.toISOString(),
      actualPortDepartureTime: this.actualPortDepartureTime.toISOString(),
      operatorId: this.operatorId || undefined
    });
  }

  cancel() {
    this.dialogRef.close(null);
  }
}
