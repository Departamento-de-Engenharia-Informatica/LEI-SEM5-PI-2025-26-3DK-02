import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

// Angular Material Imports
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { VveService } from '../../services/vve.service';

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
    MatProgressSpinnerModule
  ],
  templateUrl: './vve-create.component.html',
  styleUrls: ['./vve-create.component.scss']
})
export class VveCreateComponent {
  private fb = inject(FormBuilder);
  private vveService = inject(VveService);
  private router = inject(Router);

  loading = false;
  error: string | null = null;

  form = this.fb.group({
    vvnId: ['', [Validators.required]],
    vesselIdentifier: ['', [Validators.required]],
    actualArrivalTime: ['', [Validators.required]],
    creatorUserId: ['user_admin']
  });

  goBack(): void {
    this.router.navigate(['/vve']);
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;

    const payload = this.form.getRawValue();

    // @ts-ignore - Caso o DTO no serviço precise de ajuste manual
    this.vveService.create(payload).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/vve']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Erro ao comunicar com o servidor. Verifique a ligação.';
        console.error('VVE Submit Error:', err);
      }
    });
  }
}
