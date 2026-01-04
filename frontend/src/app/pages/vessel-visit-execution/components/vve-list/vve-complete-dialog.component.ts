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

  // local model (minutes)
  berthOccupancyMinutes: number | null = null; // minutes ship occupied the berth
  departureOffsetMinutes: number | null = null; // minutes after unberth until port departure
  operatorId: string = '';

  // preview computed timestamps
  previewBaseIso: string | null = null;
  previewUnberthIso: string | null = null;
  previewPortDepartureIso: string | null = null;

  constructor() {
    const vve = this.data?.vve;
    if (vve) {
      // If actualUnberthTime exists and actualBerthTime exists, compute occupancy minutes
      try {
        const arrival = vve.actualArrivalTime ? new Date(vve.actualArrivalTime) : null;
        const berth = vve.actualBerthTime ? new Date(vve.actualBerthTime) : null;
        const unberth = vve.actualUnberthTime ? new Date(vve.actualUnberthTime) : null;
        const portDep = vve.actualPortDepartureTime ? new Date(vve.actualPortDepartureTime) : null;

        if (berth && unberth) {
          this.berthOccupancyMinutes = Math.round((unberth.getTime() - berth.getTime()) / 60000);
        }

        if (unberth && portDep) {
          this.departureOffsetMinutes = Math.round((portDep.getTime() - unberth.getTime()) / 60000);
        }

        // set preview if enough info
        this.updatePreview();

      } catch (e) {
        // ignore parse errors
      }
    }
  }

  private getBaseMs(): number | null {
    const vve = this.data?.vve;
    if (!vve) return null;
    // prefer actualBerthTime when available, otherwise fall back to arrival
    const berth = vve.actualBerthTime ? new Date(vve.actualBerthTime) : null;
    const arrival = vve.actualArrivalTime ? new Date(vve.actualArrivalTime) : null;
    if (berth && !isNaN(berth.getTime())) return berth.getTime();
    if (arrival && !isNaN(arrival.getTime())) return arrival.getTime();
    return null;
  }

  updatePreview() {
    const baseMs = this.getBaseMs();
    if (baseMs === null) {
      this.previewBaseIso = null;
      this.previewUnberthIso = null;
      this.previewPortDepartureIso = null;
      return;
    }

    this.previewBaseIso = new Date(baseMs).toISOString();

    if (this.berthOccupancyMinutes !== null && this.berthOccupancyMinutes !== undefined) {
      const unberthMs = baseMs + Math.round(this.berthOccupancyMinutes) * 60000;
      this.previewUnberthIso = new Date(unberthMs).toISOString();

      const depOffset = (this.departureOffsetMinutes !== null && this.departureOffsetMinutes !== undefined) ? Math.round(this.departureOffsetMinutes) : 0;
      const portDepMs = unberthMs + depOffset * 60000;
      this.previewPortDepartureIso = new Date(portDepMs).toISOString();
    } else {
      this.previewUnberthIso = null;
      this.previewPortDepartureIso = null;
    }
  }

  confirm() {
    // need berthOccupancyMinutes (number) and base time available
    const baseMs = this.getBaseMs();
    if (baseMs === null) return;
    if (this.berthOccupancyMinutes === null || this.berthOccupancyMinutes === undefined) return;

    const unberthMs = baseMs + Math.round(this.berthOccupancyMinutes) * 60000;
    const depOffset = (this.departureOffsetMinutes !== null && this.departureOffsetMinutes !== undefined) ? Math.round(this.departureOffsetMinutes) : 0;
    const portDepMs = unberthMs + depOffset * 60000;

    this.dialogRef.close({
      actualUnberthTime: new Date(unberthMs).toISOString(),
      actualPortDepartureTime: new Date(portDepMs).toISOString(),
      operatorId: this.operatorId || undefined,
      berthOccupancyMinutes: this.berthOccupancyMinutes,
      departureOffsetMinutes: this.departureOffsetMinutes
    });
  }

  cancel() {
    this.dialogRef.close(null);
  }
}
