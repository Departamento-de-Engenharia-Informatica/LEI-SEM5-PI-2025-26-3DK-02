import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ActivationService {
  private base = '/auth/google';

  constructor(private http: HttpClient) {}

  validateToken(token: string): Observable<any> {
    return this.http.post(`${this.base}/activation/validate`, { token });
  }

  completeActivation(token: string, idToken: string) {
    return this.http.post(`${this.base}/activation/complete`, { token, idToken });
  }

  sendActivation(email: string) {
    return this.http.post(`${this.base}/users/${encodeURIComponent(email)}/send-activation`, {});
  }
}
