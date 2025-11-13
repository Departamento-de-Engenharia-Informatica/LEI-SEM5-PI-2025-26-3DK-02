import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private roleSubject = new BehaviorSubject<string | null>(localStorage.getItem('role'));
  private nameSubject = new BehaviorSubject<string | null>(localStorage.getItem('name'));
  private fotoSubject = new BehaviorSubject<string | null>(localStorage.getItem('foto'));

  role$ = this.roleSubject.asObservable();
  name$ = this.nameSubject.asObservable();
  foto$ = this.fotoSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Chamado após login Google
  loginWithGoogle(code: string) {
    return this.http.post<any>('/auth/google', { code }).pipe(
      tap(res => {
        localStorage.setItem('access_token', res.access_token);
        localStorage.setItem('refresh_token', res.refresh_token);
        localStorage.setItem('idToken', res.idToken);
        localStorage.setItem('email', res.email);
        localStorage.setItem('name', res.name);
        localStorage.setItem('foto', res.foto);
        localStorage.setItem('role', res.role);

        this.roleSubject.next(res.role);
        this.nameSubject.next(res.name);
        this.fotoSubject.next(res.foto);
      })
    );
  }

  // Atualiza info do utilizador autenticado
  loadUser(idToken: string) {
    return this.http.post<any>('/auth/google/user', { idToken }).pipe(
      tap(user => {
        localStorage.setItem('email', user.email);
        localStorage.setItem('name', user.name);
        localStorage.setItem('foto', user.foto);
        localStorage.setItem('role', user.role);
        this.roleSubject.next(user.role);
        this.nameSubject.next(user.name);
        this.fotoSubject.next(user.foto);
      })
    );
  }

  logout() {
    localStorage.clear();
    this.roleSubject.next(null);
    this.nameSubject.next(null);
    this.fotoSubject.next(null);
  }

  getRole() { return localStorage.getItem('role'); }
  getName() { return localStorage.getItem('name'); }
  getFoto() { return localStorage.getItem('foto'); }
  isLoggedIn() { return !!localStorage.getItem('access_token'); }
}
