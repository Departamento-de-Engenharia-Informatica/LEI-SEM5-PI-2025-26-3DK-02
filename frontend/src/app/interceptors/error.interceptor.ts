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
      // Handle 401 Unauthorized - notify user but DO NOT redirect automatically
      if (error.status === 401) {
        feedback.showError('Sessão expirada ou não autenticado. Por favor, faça login novamente.');
        // NÃO redirecionar automaticamente para '/' aqui — permitir que a navegação do usuário continue
        return throwError(() => error);
      }

      // Handle 403 Forbidden - notify user but DO NOT redirect automatically
      if (error.status === 403) {
        feedback.showError('Acesso negado. Você não tem permissão para realizar esta ação.');
        // Opcional: poderíamos navegar para /access-denied, mas evitar navegação automática para não interromper fluxo
        // router.navigate(['/access-denied']);
        return throwError(() => error);
      }

      // Handle other errors
      const message = error.error?.message || error.error?.error || 'Ocorreu um erro inesperado.';
      feedback.showError(message);
      return throwError(() => error);
    })
  );
};
