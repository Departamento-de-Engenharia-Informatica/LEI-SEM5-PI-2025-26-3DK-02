import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { FeedbackService } from '../../shared/services/feedback.service';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const feedback = inject(FeedbackService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Handle 401 Unauthorized - redirect to home/login
      if (error.status === 401) {
        feedback.showError('Sessão expirada ou não autenticado. Por favor, faça login novamente.');
        router.navigate(['/']);
        return throwError(() => error);
      }
      
      // Handle 403 Forbidden - redirect to access denied
      if (error.status === 403) {
        feedback.showError('Acesso negado. Você não tem permissão para realizar esta ação.');
        router.navigate(['/access-denied']);
        return throwError(() => error);
      }

      // Handle other errors
      const message = error.error?.message || error.error?.error || 'Ocorreu um erro inesperado.';
      feedback.showError(message);
      return throwError(() => error);
    })
  );
};
