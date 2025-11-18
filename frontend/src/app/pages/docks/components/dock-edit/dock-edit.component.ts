import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DockService } from '../../services/dock.service';
import { FeedbackService } from '../../../../../shared/services/feedback.service';
import { MaterialModule } from '../../../../../shared/material.module';
import { VesselTypeService, VesselTypeDTO } from '../../../vessel-types/services/vessel-types.service';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-dock-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule,MatChipsModule],
  templateUrl: './dock-edit.component.html',
  styleUrls: ['./dock-edit.component.scss']
})
export class DockEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private dockService = inject(DockService);
  private feedback = inject(FeedbackService);
  private router = inject(Router);
  private vesselTypeService = inject(VesselTypeService);

  form!: FormGroup;
  loading = false;
  id: string | null = null;

  vesselTypes: VesselTypeDTO[] = [];
  originalVesselTypes: string[] = []; // track original vessel types for diff

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      location: ['', Validators.required],
      length: [0, [Validators.required, Validators.min(0.0001)]],
      depth: [0, [Validators.required, Validators.min(0.0001)]],
      maxDraft: [0, [Validators.required, Validators.min(0.0001)]],
      stsCranes: [0, [Validators.required, Validators.min(0)]],
      vesselTypes: [[]]
    });

    this.id = this.route.snapshot.paramMap.get('id');
    this.loadVesselTypes();
    if (this.id) this.loadDock();
  }

  loadVesselTypes(): void {
    this.vesselTypeService.getAll().subscribe({
      next: (res) => (this.vesselTypes = res.filter((v) => v.active)),
      error: (err) => console.error('Erro ao carregar tipos de navio:', err)
    });
  }

  loadDock(): void {
    if (!this.id) return;
    this.loading = true;

    this.dockService.getById(this.id).subscribe({
      next: (d) => {
        this.form.patchValue({
          name: d.name,
          location: d.location,
          length: d.length,
          depth: d.depth,
          maxDraft: d.maxDraft,
          stsCranes: d.stsCranes,
          vesselTypes: d.vesselTypes || []
        });
        this.originalVesselTypes = [...(d.vesselTypes || [])];
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showError(err, 'Erro ao carregar a doca.');
      }
    });
  }

    submit() {
    if (!this.id) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
  
    this.loading = true;
    const vals = this.form.value;
  
    // Step 1: Atualizar nome
    this.dockService.updateName(this.id, vals.name).subscribe({
      next: () => {
        // Step 2: Atualizar localização
        this.dockService.updateLocation(this.id!, vals.location).subscribe({
          next: () => {
            // Step 3: Atualizar dimensões
            this.dockService.updateDimensions(this.id!, vals.length, vals.depth, vals.maxDraft).subscribe({
              next: () => {
                // Step 4: Atualizar STS Cranes
                this.dockService.updateSTSCranes(this.id!, vals.stsCranes).subscribe({
                  next: () => this.syncVesselTypes(vals.vesselTypes),
                  error: (err) => {
                    this.loading = false;
                    this.feedback.showError(err, 'Erro ao atualizar STS Cranes.');
                  }
                });
              },
              error: (err) => {
                this.loading = false;
                this.feedback.showError(err, 'Erro ao atualizar dimensões.');
              }
            });
          },
          error: (err) => {
            this.loading = false;
            this.feedback.showError(err, 'Erro ao atualizar localização.');
          }
        });
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showError(err, 'Erro ao atualizar nome.');
      }
    });
  }


  private syncVesselTypes(newTypes: string[]) {
    if (!this.id) return;

    const toAdd = newTypes.filter((t) => !this.originalVesselTypes.includes(t));
    const toRemove = this.originalVesselTypes.filter((t) => !newTypes.includes(t));

    const operations = [
      ...toAdd.map((id) => this.dockService.addVesselType(this.id!, id)),
      ...toRemove.map((id) => this.dockService.removeVesselType(this.id!, id))
    ];

    if (operations.length === 0) {
      this.finishSave();
      return;
    }

    let done = 0;
    operations.forEach((op) => {
      op.subscribe({
        next: () => {
          done++;
          if (done === operations.length) this.finishSave();
        },
        error: (err) => {
          console.error('Erro ao atualizar tipos de navio:', err);
          this.finishSave();
        }
      });
    });
  }

  private finishSave() {
    this.loading = false;
    this.feedback.showSuccess('Doca atualizada com sucesso.');
    this.router.navigate(['/docks']);
  }

  goBack() {
    this.router.navigate(['/docks']);
  }

  getError(controlName: string) {
    const ctrl = this.form.get(controlName);
    if (!ctrl) return null;
    if (ctrl.hasError('required')) return 'Campo obrigatório';
    if (ctrl.hasError('min')) return 'Valor inválido';
    if (ctrl.hasError('serverError')) return ctrl.getError('serverError');
    return null;
  }

  removeVesselType(id: string) {
  const current = this.form.get('vesselTypes')?.value || [];
  this.form.get('vesselTypes')?.setValue(current.filter((v: string) => v !== id));
}

getVesselTypeName(id: string): string {
  const vt = this.vesselTypes.find(v => v.id === id);
  return vt ? vt.name : id;
}


}
