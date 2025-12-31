import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

// Angular Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { VveService } from '../../services/vve.service';
import { VvnService } from '../../../vessel-visit-notifications/services/vvn.service';
import { VesselVisitNotificationDto } from '../../../vessel-visit-notifications/models/vvn.dto';

@Component({
  selector: 'app-vve-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './vve-create.component.html',
  styleUrls: ['./vve-create.component.scss']
})
export class VveCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private vveService = inject(VveService);
  private vvnService = inject(VvnService);
  private router = inject(Router);

  loading = false;
  loadingVvns = false;
  error: string | null = null;
  vvns: VesselVisitNotificationDto[] = [];

  form = this.fb.group({
    vvnId: ['', [Validators.required]],
    vesselIdentifier: ['', [Validators.required]],
    actualArrivalTime: ['', [Validators.required]],
    plannedDockId: ['', [Validators.required]],
    creatorUserId: localStorage.getItem('userRole') || '',
  });

  ngOnInit(): void {
    this.loadVVNs();
    this.setupAutoFill();
  }

  loadVVNs(): void {
    this.loadingVvns = true;
    this.vvnService.getAll().subscribe({
      next: (data) => {
        this.vvns = data.filter(vvn => vvn.status === 'Approved');
        this.loadingVvns = false;
      },
      error: (err) => {
        this.error = 'Erro ao carregar lista de Nomeações (VVN).';
        this.loadingVvns = false;
      }
    });
  }

  setupAutoFill(): void {
    this.form.get('vvnId')?.valueChanges.subscribe(selectedId => {
      const vvn = this.vvns.find(v => v.id === selectedId);

      if (vvn) {
        const vesselName =
          vvn.vesselsDto?.length ? vvn.vesselsDto[0].name : '';

        const dockId = vvn.assignedDockId ?? '';

        this.form.patchValue({
          vesselIdentifier: vesselName,
          plannedDockId: dockId
        });
      } else {
        this.form.patchValue({
          vesselIdentifier: '',
          plannedDockId: ''
        });
      }
    });
  }


  goBack(): void {
    this.router.navigate(['/vve']);
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;
    const payload = this.form.getRawValue();

    this.vveService.create(payload as any).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/vve']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Erro ao comunicar com o servidor.';
      }
    });
  }
}
