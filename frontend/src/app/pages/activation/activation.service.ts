import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ActivationService {

  // Use environment configuration for backend URL
  private base = environment.apiUrl.replace(/\/$/, '') + '/auth/google';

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
