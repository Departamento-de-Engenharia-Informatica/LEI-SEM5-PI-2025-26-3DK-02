import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  constructor(private snackBar: MatSnackBar) {}

  showSuccess(message: string) {
    this.snackBar.open(message, 'OK', {
      duration: 3000,
      panelClass: ['snackbar-success']
    });
  }

  showInfo(message: string) {
    this.snackBar.open(message, 'OK', {
      duration: 2500,
      panelClass: ['snackbar-info']
    });
  }

  showError(error: any, fallback: string = 'Ocorreu um erro.') {
    // Normaliza a mensagem
    let message = fallback;
    if (typeof error === 'string') {
      message = error;
    } else if (error?.error?.message) {
      message = error.error.message;
    } else if (error?.message) {
      message = error.message;
    } else if (error?.status && !error?.error) {
      message = `Erro ${error.status}: ${error.statusText || ''}`;
    }
    console.error('FeedbackService - error:', error);
    this.snackBar.open(message, 'Fechar', {
      duration: 5000,
      panelClass: ['snackbar-error']
    });
  }
}
