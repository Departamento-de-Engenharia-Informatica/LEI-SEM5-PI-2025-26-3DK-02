import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MaterialModule } from '../../../../shared/material.module';
import { FeedbackService } from '../../../../shared/services/feedback.service';
import { StorageAreaService, StorageAreaDTO, UpdatingStorageAreaDTO } from '../services/storage-area.service';
import { DockService, DockDTO } from '../../docks/services/dock.service';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'app-storage-area-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule,MatCheckboxModule],
  templateUrl: './storage-area-edit.component.html',
  styleUrls: ['./storage-area-edit.component.scss']
})
export class StorageAreaEditComponent implements OnInit {
  form!: FormGroup;
  docks: DockDTO[] = [];
  areaId!: string;
  loading = false;

  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private feedback = inject(FeedbackService);
  private storageService = inject(StorageAreaService);
  private dockService = inject(DockService);

  ngOnInit(): void {
    this.areaId = this.route.snapshot.paramMap.get('id')!;
    this.buildForm();
    this.loadDocks();
    this.loadArea();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      code: [{ value: '', disabled: true }],
      description: ['', Validators.required],
      location: ['', Validators.required],
      type: ['', Validators.required],
      maxCapacityTEU: [0, [Validators.required, Validators.min(1)]],
      currentOccupancyTEU: [0, [Validators.required, Validators.min(0)]],
      portScope: [true],
      servedDocks: this.fb.array([])
    });
  }

  get servedDocks(): FormArray {
    return this.form.get('servedDocks') as FormArray;
  }

  private loadDocks(): void {
    this.dockService.getAll().subscribe({
      next: (res) => (this.docks = res),
      error: (err) => this.feedback.showError(err, 'Erro ao carregar docas.')
    });
  }

  private loadArea(): void {
    this.loading = true;
    this.storageService.getById(this.areaId).subscribe({
      next: (area: StorageAreaDTO) => {
        // populate basic fields
        this.form.patchValue({
          code: area.code,
          description: area.description,
          location: area.location,
          type: area.type,
          maxCapacityTEU: area.maxCapacityTEU,
          currentOccupancyTEU: area.currentOccupancyTEU ?? 0,
          portScope: area.portScope ?? true
        });

        // servedDocks: clear then push from area.servedDocks (if any)
        this.servedDocks.clear();
        (area.servedDocks ?? []).forEach(sd => {
          this.servedDocks.push(
            this.fb.group({
              dockId: [sd.dockId, Validators.required],
              distanceMeters: [sd.distanceMeters, [Validators.required, Validators.min(1)]]
            })
          );
        });

        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showError(err, 'Erro ao carregar a área de armazenamento.');
        this.router.navigate(['/storage-areas']);
      }
    });
  }

  onPortScopeChange(): void {
    const portScope = this.form.get('portScope')?.value;
    if (portScope) {
      this.servedDocks.clear();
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
      this.feedback.showError('Por favor, corrija os erros no formulário.');
      return;
    }

    const raw = this.form.getRawValue() as {
      description: string;
      location: string;
      type: string;
      maxCapacityTEU: number;
      currentOccupancyTEU: number;
      portScope: boolean;
      servedDocks: { dockId: string; distanceMeters: number }[];
    };

    // Validate occupancy <= max capacity
    if (raw.currentOccupancyTEU > raw.maxCapacityTEU) {
      this.feedback.showError('A ocupação atual não pode exceder a capacidade máxima (TEU).');
      return;
    }

    const dto: UpdatingStorageAreaDTO = {
      id: this.areaId,
      description: raw.description,
      location: raw.location,
      type: raw.type,
      maxCapacityTEU: raw.maxCapacityTEU,
      currentOccupancyTEU: raw.currentOccupancyTEU,
      portScope: raw.portScope,
      servedDocks: raw.portScope ? [] : (raw.servedDocks ?? [])
    };

    this.loading = true;
    this.storageService.update(this.areaId, dto).subscribe({
      next: () => {
        this.loading = false;
        this.feedback.showSuccess('Área atualizada com sucesso.');
        this.router.navigate(['/storage-areas']);
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showError(err, 'Erro ao atualizar a área.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/storage-areas']);
  }
}
