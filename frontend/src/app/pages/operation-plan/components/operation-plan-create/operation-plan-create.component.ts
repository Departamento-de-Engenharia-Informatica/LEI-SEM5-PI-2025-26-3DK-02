import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { OperationPlanService } from '../../services/operation-plan.service';
import { CreateOperationPlanDTO, MissingPlanVVN } from '../../models/operation-plan.dto';

@Component({
  selector: 'app-operation-plan-create',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatSnackBarModule
  ],
  templateUrl: './operation-plan-create.component.html',
  styleUrls: ['./operation-plan-create.component.scss']
})
export class OperationPlanCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(OperationPlanService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  form: FormGroup;
  missingVVNs: MissingPlanVVN[] = [];

  constructor() {
    this.form = this.fb.group({
      vvnId: ['', Validators.required],
      date: ['', Validators.required],
      algorithm: ['manual', Validators.required],
      totalDelay: [0, [Validators.required, Validators.min(0)]],
      createdBy: ['system'],
      operations: this.fb.array([])
    });
  }

  ngOnInit() {
    this.loadMissingVVNs();
  }

  loadMissingVVNs() {
    this.service.getMissingPlans().subscribe({
      next: (data) => this.missingVVNs = data,
      error: () => this.snackBar.open('Erro ao carregar VVNs', 'Fechar')
    });
  }

  // Quando seleciona um VVN, preenche data automaticamente
  onVVNSelect(vvnId: string) {
    const selected = this.missingVVNs.find(v => v.vvnId === vvnId);
    if (selected) {
      // Formata data para YYYY-MM-DD
      const dateStr = new Date(selected.actualArrivalTime).toISOString().split('T')[0];
      this.form.patchValue({ date: dateStr });

      // Adiciona uma operação base automaticamente
      this.clearOperations();
      this.addOperation(selected.vesselIdentifier, selected.plannedDockId || '');
    }
  }

  // Getters para FormArray
  get operations() {
    return this.form.get('operations') as FormArray;
  }

  addOperation(vesselName: string = '', dock: string = '') {
    const opGroup = this.fb.group({
      dock: [dock, Validators.required],
      vesselName: [vesselName, Validators.required],
      startTime: [0, Validators.required],
      endTime: [0, Validators.required],
      cranesUsed: [1, [Validators.required, Validators.min(1)]]
    });
    this.operations.push(opGroup);
  }

  removeOperation(index: number) {
    this.operations.removeAt(index);
  }

  clearOperations() {
    while (this.operations.length !== 0) {
      this.operations.removeAt(0);
    }
  }

  submit() {
    if (this.form.invalid) return;

    const payload: CreateOperationPlanDTO = this.form.value;

    this.service.create(payload).subscribe({
      next: () => {
        this.snackBar.open('Plano criado com sucesso!', 'OK', { duration: 3000 });
        this.router.navigate(['/operation-plans']);
      },
      error: (err) => {
        const msg = err.error?.error || 'Erro ao criar plano';
        this.snackBar.open(msg, 'Fechar', { duration: 5000 });
      }
    });
  }

  cancel() {
    this.router.navigate(['/operation-plans']);
  }
}
