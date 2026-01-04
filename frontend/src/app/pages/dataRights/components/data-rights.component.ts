import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { DataRightsService } from '../service/data-rights.service';
import { RectifyDataRequest, UserDataRequestDto, UserDataDto } from '../models/data-rights.dto';

@Component({
  selector: 'app-data-rights',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule,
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

  // Carrega dados do usuário do localStorage
  loadUserData(): void {
    this.form.patchValue({
      name: localStorage.getItem('userName') || '',
      foto: localStorage.getItem('foto') || ''
    });
  }

  // Carrega histórico de pedidos
  loadHistory(): void {
    const email = localStorage.getItem('email') || '';
    this.dataRightsService.getMyHistory(email).subscribe({
      next: (data) => this.history = data,
      error: (err) => {
        console.error(err);
        this.error = 'Não foi possível carregar o histórico.';
      }
    });
  }

  // Retificar dados do usuário
  get isUnchanged(): boolean {
    const currentName = this.form.value.name;
    const currentFoto = this.form.value.foto;

    const originalName = localStorage.getItem('userName') || '';
    const originalFoto = localStorage.getItem('foto') || '';

    return currentName === originalName && currentFoto === originalFoto;
  }
  submitRectification(): void {
    if (this.form.invalid || this.isUnchanged) return;

    this.loading = true;
    const email = localStorage.getItem('email') || '';

    const payload: RectifyDataRequest = {
      name: this.form.value.name!,
      foto: this.form.value.foto!,
      email
    };

    this.dataRightsService.rectifyData(payload).subscribe({
      next: (res) => {
        this.loading = false;
        this.snackBar.open(res.message, 'Sucesso', { duration: 3000 });
        localStorage.setItem('userName', res.data.name);
        localStorage.setItem('foto', res.data.foto);
        this.loadHistory();
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.error || 'Erro ao atualizar.';
      }
    });
  }

  // Exportar dados do usuário
  downloadMyData(): void {
    const email = localStorage.getItem('email') || '';
    this.loading = true;

    this.dataRightsService.exportMyData(email);

    setTimeout(() => {
      this.loading = false;
      this.loadHistory();
    }, 2000);
  }

  // Solicitar eliminação da conta
  requestDeletion(): void {
    const email = localStorage.getItem('email') || '';
    if (confirm('Tem a certeza? Esta ação é irreversível.')) {
      this.dataRightsService.deleteAccount(email).subscribe({
        next: (res) => {
          this.snackBar.open(res.message, 'OK', { duration: 5000 });
          localStorage.clear();
          this.router.navigate(['/']);
        },
        error: (err) => {
          this.error = err?.error?.error || 'Erro ao processar eliminação.';
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/controlpanel']);
  }
}
