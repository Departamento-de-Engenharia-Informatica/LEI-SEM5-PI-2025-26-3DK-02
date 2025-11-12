import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { VesselService, CreatingVesselDto } from '../../services/vessel.service';
import { VesselTypeService, VesselTypeDTO } from '../../../vessel-types/services/vessel-types.service';

@Component({
  selector: 'app-vessel-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './vessel-create.component.html',
  styleUrls: ['./vessel-create.component.scss']
})
export class VesselCreateComponent implements OnInit {
  form!: FormGroup;
  vesselTypes: VesselTypeDTO[] = [];
  loading = false;

  constructor(
    private fb: FormBuilder,
    private vesselService: VesselService,
    private vesselTypeService: VesselTypeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      imo: ['', [Validators.required, Validators.pattern(/^\d{7}$/)]],
      name: ['', Validators.required],
      vesselTypeId: ['', Validators.required],
      operatorName: ['', Validators.required]
    });

    this.vesselTypeService.getAll().subscribe({
      next: (types) => (this.vesselTypes = types),
      error: (err) => console.error('Error loading vessel types', err)
    });
  }

  getError(controlName: string): string | null {
    const control = this.form.get(controlName);
    if (!control || !control.touched || !control.errors) return null;

    if (control.hasError('required')) return 'Este campo é obrigatório.';
    if (control.hasError('pattern') && controlName === 'IMO')
      return 'O número IMO deve ter exatamente 7 dígitos.';
    return 'Valor inválido.';
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;

    const dto: CreatingVesselDto = this.form.value;

    this.vesselService.create(dto).subscribe({
      next: () => {
        this.loading = false;
        alert('Navio criado com sucesso!');
        this.router.navigate(['/vessels']);
      },
      error: (err) => {
        this.loading = false;
        console.error(err);
        alert('Erro ao criar navio. Verifique os dados e tente novamente.');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/vessels']);
  }
}
