import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { VesselService, VesselDto } from '../../services/vessel.service';
import { VesselTypeService, VesselTypeDTO } from '../../../vessel-types/services/vessel-types.service';

@Component({
  selector: 'app-vessel-edit',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './vessel-edit.component.html',
  styleUrls: ['./vessel-edit.component.scss']
})
export class VesselEditComponent implements OnInit {
  form!: FormGroup;
  vesselId!: string;
  vesselTypes: VesselTypeDTO[] = [];
  loading = false;

  constructor(
    private fb: FormBuilder,
    private vesselService: VesselService,
    private vesselTypeService: VesselTypeService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.vesselId = this.route.snapshot.paramMap.get('id')!;
    this.form = this.fb.group({
      imo: ['', [Validators.required, Validators.pattern(/^\d{7}$/)]],
      name: ['', Validators.required],
      vesselTypeId: ['', Validators.required],
      operatorName: ['', Validators.required]
    });

    this.loadVesselTypes();
    this.loadVessel();
  }

  private loadVesselTypes(): void {
    this.vesselTypeService.getAll().subscribe({
      next: (types) => (this.vesselTypes = types),
      error: (err) => console.error('Erro ao carregar tipos de navio', err)
    });
  }

  private loadVessel(): void {
    this.loading = true;
    this.vesselService.getById(this.vesselId).subscribe({
      next: (vessel) => {
        this.form.patchValue({
          imo: vessel.imo,
          name: vessel.name,
          vesselTypeId: vessel.vesselTypeId,
          operatorName: vessel.operatorName
        });
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar navio', err);
        this.snackBar.open('Não foi possível carregar os dados do navio.', 'Fechar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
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
    const updated: VesselDto = {
      id: this.vesselId,
      imo: this.form.value.imo,
      name: this.form.value.name,
      vesselTypeId: this.form.value.vesselTypeId,
      operatorName: this.form.value.operatorName
    };

    this.vesselService.update(this.vesselId, updated).subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open('Navio atualizado com sucesso!', 'Fechar', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.router.navigate(['/vessels']);
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.snackBar.open('Erro ao atualizar o navio.', 'Fechar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/vessels']);
  }
}
