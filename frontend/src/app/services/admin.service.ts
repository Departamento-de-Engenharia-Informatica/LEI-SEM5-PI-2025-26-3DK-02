// admin.service.ts - ATUALIZADO
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserDTO {
  email: string;
  name: string;
  foto: string;
  role: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private baseUrl = `${environment.apiUrl}/api/user`;

  constructor(private http: HttpClient) {}

  getUsers(): Observable<UserDTO[]> {
    return this.http.get<UserDTO[]>(`${this.baseUrl}/users`);
  }

  createUser(userData: { email: string; name: string; foto?: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/create`, userData);
  }

  activateUser(email: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/users/${encodeURIComponent(email)}/activate-by-email`, {});
  }

  deactivateUser(email: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/deactivate?email=${encodeURIComponent(email)}`, {});
  }

  changeRole(email: string, role: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/users/${encodeURIComponent(email)}/role`, { role });
  }
}
