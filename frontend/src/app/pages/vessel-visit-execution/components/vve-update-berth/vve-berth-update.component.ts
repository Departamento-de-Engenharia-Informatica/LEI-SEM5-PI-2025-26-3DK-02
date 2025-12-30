import { Component, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { VveService } from '../../services/vve.service';
import { VesselVisitExecutionDto } from '../../models/vve.dto';

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


@Component({
  selector: 'app-vve-berth-update',
  standalone: true,
    imports: [
    CommonModule,
    ReactiveFormsModule,
    HttpClientModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './vve-berth-update.component.html'
})
export class VveBerthUpdateComponent {

  @Input() vve!: VesselVisitExecutionDto;

  form: FormGroup;
  loading = false;
  error?: string;

  constructor(
    private fb: FormBuilder,
    private vveService: VveService
  ) {
    this.form = this.fb.group({
      actualBerthTime: ['', Validators.required],
      actualDockId: ['', Validators.required]
    });
  }

  submit() {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = undefined;

    const operatorId = 'logistics-operator-1';

    this.vveService.updateBerthAndDock(
      this.vve.domainId!,
      this.form.value.actualBerthTime,
      this.form.value.actualDockId,
      operatorId
    ).subscribe({
      next: () => this.loading = false,
      error: err => {
        this.error = err.error?.error || 'Erro ao atualizar atracação';
        this.loading = false;
      }
    });
  }
}
