import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { DataRightsService } from '../service/data-rights.service';
import { RectifyDataRequest, UserDataRequestDto, UserDataDto } from '../models/data-rights.dto';

@Component({
  selector: 'app-data-rights',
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
    MatDividerModule,
    MatSnackBarModule
  ],
  templateUrl: './data-rights.component.html',
  styleUrls: ['./data-rights.component.scss']
})
export class DataRightsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dataRightsService = inject(DataRightsService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  loading = false;
  error: string | null = null;
  history: UserDataRequestDto[] = [];

  form = this.fb.group({
    name: ['', [Validators.required]],
    foto: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.loadUserData();
    this.loadHistory();
  }

  loadUserData(): void {
    const currentName = localStorage.getItem('userName') || '';
    const currentFoto = localStorage.getItem('userFoto') || '';
    this.form.patchValue({ name: currentName, foto: currentFoto });
  }

  loadHistory(): void {
    this.dataRightsService.getMyHistory().subscribe({
      next: (data: UserDataRequestDto[]) => {
        this.history = data;
      },
      error: (err: any) => {
        console.error('Erro ao carregar histórico', err);
        this.error = 'Não foi possível carregar o histórico de pedidos.';
      }
    });
  }

  downloadMyData(): void {
    this.loading = true;
    this.dataRightsService.exportMyData();
    setTimeout(() => {
      this.loading = false;
      this.loadHistory();
      this.snackBar.open('Cópia dos dados gerada com sucesso.', 'Fechar', { duration: 3000 });
    }, 1500);
  }

  submitRectification(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = null;

    const payload = this.form.getRawValue() as RectifyDataRequest;

    this.dataRightsService.rectifyData(payload).subscribe({
      next: (res: {message: string, data: UserDataDto}) => {
        this.loading = false;
        this.snackBar.open(res.message, 'Sucesso', { duration: 3000 });

        localStorage.setItem('userName', res.data.name);
        localStorage.setItem('userFoto', res.data.foto);

        this.loadHistory();
      },
      error: (err: any) => {
        this.loading = false;
        this.error = err?.error?.error || 'Erro ao comunicar com o servidor.';
      }
    });
  }

  requestDeletion(): void {
    if (confirm('Tem a certeza que deseja eliminar a sua conta? Esta ação anonimizará os seus dados e é irreversível.')) {
      this.loading = true;
      this.dataRightsService.deleteAccount().subscribe({
        next: (res: {message: string}) => {
          this.snackBar.open(res.message, 'Adeus', { duration: 5000 });
          localStorage.clear();
          this.router.navigate(['/']);
        },
        error: (err: any) => {
          this.loading = false;
          this.error = err?.error?.error || 'Erro ao processar eliminação.';
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/controlpanel']);
  }
}
