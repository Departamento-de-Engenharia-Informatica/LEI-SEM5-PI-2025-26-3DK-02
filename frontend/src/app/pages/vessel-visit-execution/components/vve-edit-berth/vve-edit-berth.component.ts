import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { VveService } from '../../services/vve.service';
import { VesselVisitExecutionDto } from '../../models/vve.dto';
import { AuthService } from '../../../../auth.service';

@Component({
  selector: 'app-vve-berth-edit',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './vve-berth-edit.component.html'
})
export class VveBerthEditComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private vveService = inject(VveService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  vve!: VesselVisitExecutionDto;
  vveId!: string;
  loading = true;

  form = this.fb.group({
    actualBerthTime: ['', Validators.required],
    actualDockId: ['', Validators.required]
  });

  ngOnInit(): void {
    this.vveId = this.route.snapshot.paramMap.get('id')!;
    this.loadVve();
  }

  loadVve(): void {
    // getByVvnId returns an array → take first
    this.vveService.getByVvnId(this.vveId).subscribe({
      next: ([vve]) => {
        this.vve = vve;
        this.loading = false;
      },
      error: () => {
        alert('Erro ao carregar VVE');
        this.router.navigate(['/vve']);
      }
    });
  }

  save(): void {
    if (this.form.invalid) return;

    const operatorId = this.authService.email;

    if (!operatorId) {
      alert('Utilizador não autenticado');
      return;
    }

    const { actualBerthTime, actualDockId } = this.form.value;

    this.vveService.updateBerthAndDock(
      this.vve.domainId,
      actualBerthTime!,
      actualDockId!,
      operatorId
    ).subscribe({
      next: () => this.router.navigate(['/vve']),
      error: () => alert('Erro ao guardar acostagem')
    });
  }
}
