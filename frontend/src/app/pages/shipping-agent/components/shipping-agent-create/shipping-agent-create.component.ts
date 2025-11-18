import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { ShippingAgentService } from '../../services/shippingg-agent.service';
import { ShippingAgentRepresentativeService, ShippingAgentRepresentativeDto } from '../../shipping-agent-representaive/shipping-agent-representative.service';

@Component({
  selector: 'app-shipping-agent-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatSelectModule
  ],
  templateUrl: './shipping-agent-create.component.html',
  styleUrls: ['./shipping-agent-create.component.scss']
})
export class ShippingAgentCreateComponent implements OnInit {
  form: FormGroup;
  representatives: ShippingAgentRepresentativeDto[] = [];
  loading = false;

  constructor(
    private fb: FormBuilder,
    private agentService: ShippingAgentService,
    private repService: ShippingAgentRepresentativeService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      legalName: ['', Validators.required],
      alternativeName: [''],
      address: ['', Validators.required],
      taxNumber: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      representativeIds: this.fb.array([this.fb.control('', Validators.required)])
    });
  }

  ngOnInit(): void {
    this.loadRepresentatives();
  }

  get representativeIds(): FormArray {
    return this.form.get('representativeIds') as FormArray;
  }

  addRepresentativeField(): void {
    this.representativeIds.push(this.fb.control('', Validators.required));
  }

  removeRepresentativeField(index: number): void {
    if (this.representativeIds.length > 1) {
      this.representativeIds.removeAt(index);
    }
  }

  loadRepresentatives(): void {
    this.loading = true;
    this.repService.getAll().subscribe({
      next: (data) => {
        this.representatives = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading representatives', err);
        this.loading = false;
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dto = {
      legalName: this.form.value.legalName,
      alternativeName: this.form.value.alternativeName,
      address: this.form.value.address,
      taxNumber: this.form.value.taxNumber,
      representativeIds: this.form.value.representativeIds
    };

    this.agentService.create(dto).subscribe({
      next: () => {
        this.snackBar.open('Shipping Agent registered successfully!', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.router.navigate(['/shipping-agents']);
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Error registering Shipping Agent.', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  getError(controlName: string): string | null {
  const control = this.form.get(controlName);

  if (!control) return null;
  if (!(control.touched || control.dirty)) return null;

  if (control.hasError('required')) return 'Campo obrigatório';
  if (control.hasError('min')) return 'Valor demasiado baixo';
  if (control.hasError('maxlength')) return 'Texto demasiado longo';
  if (control.hasError('pattern')) return 'Formato inválido';

  return null;
}


  goBack(): void {
  this.router.navigate(['/shipping-agents']); 
}

}
