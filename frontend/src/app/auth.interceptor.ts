// auth.interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.auth.token;

    // Clona a request e adiciona o token se existir
    let authReq = req;
    if (token) {
      authReq = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      });
    }

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Se access token expirou, tenta refresh
        if (error.status === 401 && this.auth.refreshToken) {
          return this.handle401Error(authReq, next);
        }
        return throwError(() => error);
      })
    );
  }

  private handle401Error(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Usa o método callWithRefresh do AuthService
    return new Observable((observer) => {
      this.auth.refreshAccessToken()
        .then(() => {
          const token = this.auth.token;
          const clonedReq = req.clone({
            setHeaders: { Authorization: `Bearer ${token}` }
          });
          next.handle(clonedReq).subscribe({
            next: (event) => observer.next(event),
            error: (err) => observer.error(err),
            complete: () => observer.complete()
          });
        })
        .catch(() => {
          // Se refresh falhar, logout
          this.auth.logout();
          observer.error('Session expired');
        });
    });
  }
}
