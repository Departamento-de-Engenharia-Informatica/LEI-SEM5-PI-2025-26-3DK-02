import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { MaterialModule } from '../../../../shared/material.module';
import { FeedbackService } from '../../../../shared/services/feedback.service';
import { DockService, DockDTO } from '../../docks/services/dock.service';
import { StorageAreaService, CreatingStorageAreaDTO } from '../services/storage-area.service';
import { MatCheckboxModule } from '@angular/material/checkbox';



@Component({
  selector: 'app-storage-area-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule,MatCheckboxModule],
  templateUrl: './storage-area-create.component.html',
  styleUrls: ['./storage-area-create.component.scss']
})
export class StorageAreaCreateComponent implements OnInit {
  form!: FormGroup;
  docks: DockDTO[] = [];

  loading = signal(false);

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private feedback = inject(FeedbackService);
  private storageService = inject(StorageAreaService);
  private dockService = inject(DockService);

  ngOnInit(): void {
    this.buildForm();
    this.loadDocks();
  }

  private buildForm(): void {
  this.form = this.fb.group({
    code: ['', [Validators.required, Validators.minLength(2)]],
    description: ['', Validators.required],
    location: ['', Validators.required],
    type: ['', Validators.required],
    maxCapacityTEU: [0, [Validators.required, Validators.min(1)]],
    portScope: [true],
    servedDocks: this.fb.array([]) // ✅ always defined, never optional
  });
}

  private loadDocks(): void {
    this.loading.set(true);
    this.dockService.getAll().subscribe({
      next: (res) => {
        this.docks = res;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.feedback.showError(err, 'Erro ao carregar as docas.');
      }
    });
  }

  get servedDocks(): FormArray {
    return this.form.get('servedDocks') as FormArray;
  }

  onPortScopeChange(): void {
    const portScope = this.form.get('portScope')?.value;
    if (portScope) {
      this.servedDocks.clear(); // clear dock-specific relations
    }
  }

  addDockRelation(): void {
    this.servedDocks.push(
      this.fb.group({
        dockId: ['', Validators.required],
        distanceMeters: [0, [Validators.required, Validators.min(1)]]
      })
    );
  }

  removeDockRelation(index: number): void {
    this.servedDocks.removeAt(index);
  }

  submit(): void {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    this.feedback.showError('Por favor, preencha todos os campos obrigatórios.');
    return;
  }

  const raw = this.form.value as {
    code: string;
    description: string;
    location: string;
    type: string;
    maxCapacityTEU: number;
    portScope: boolean;
    servedDocks: { dockId: string; distanceMeters: number }[];
  };

  const dto: CreatingStorageAreaDTO = {
    code: raw.code,
    description: raw.description,
    location: raw.location,
    type: raw.type,
    maxCapacityTEU: raw.maxCapacityTEU,
    portScope: raw.portScope,
    servedDocks: raw.portScope ? [] : raw.servedDocks || [] // ✅ safe always
  };

  if (!dto.portScope && (dto.servedDocks ?? []).length === 0) {
  this.feedback.showError('Se a área não serve todo o porto, deve associar pelo menos uma doca.');
  return;
}


  this.loading.set(true);
  this.storageService.create(dto).subscribe({
    next: () => {
      this.feedback.showSuccess('Área de armazenamento criada com sucesso!');
      this.router.navigate(['/storage-areas']);
    },
    error: (err) => {
      this.loading.set(false);
      this.feedback.showError(err, 'Erro ao criar área de armazenamento.');
    }
  });
}

  getError(controlName: string): string | null {
    const control = this.form.get(controlName);
  
    if (!control || !control.touched && !control.dirty) return null;
  
    if (control.hasError('required')) return 'Campo obrigatório';
    if (control.hasError('min')) return 'Valor demasiado baixo';
    if (control.hasError('maxlength')) return 'Texto demasiado longo';
    if (control.hasError('email')) return 'Email inválido';
  
    return null;
  }
  
  
  
  
    cancel(): void {
      this.router.navigate(['/storage-areas']);
    }
  }
