import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {

  // --------------------------------------------------------------------
  // SAFE LOCALSTORAGE HELPERS (SSR FIX)
  // --------------------------------------------------------------------
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  private safeGet(key: string): string | null {
    return this.isBrowser() ? localStorage.getItem(key) : null;
  }

  private safeSet(key: string, value: string) {
    if (this.isBrowser()) localStorage.setItem(key, value);
  }

  private safeClear() {
    if (this.isBrowser()) localStorage.clear();
  }

  private roleSubject = new BehaviorSubject<string | null>(this.safeGet('role'));
  private nameSubject = new BehaviorSubject<string | null>(this.safeGet('name'));
  private fotoSubject = new BehaviorSubject<string | null>(this.safeGet('foto'));

  role$ = this.roleSubject.asObservable();
  name$ = this.nameSubject.asObservable();
  foto$ = this.fotoSubject.asObservable();

  constructor(private http: HttpClient) {}


  loginWithGoogle(code: string) {
    return this.http.post<any>('/auth/google', { code }).pipe(
      tap(res => {
        this.safeSet('access_token', res.access_token);
        this.safeSet('refresh_token', res.refresh_token);
        this.safeSet('idToken', res.idToken);
        this.safeSet('email', res.email);
        this.safeSet('name', res.name);
        this.safeSet('foto', res.foto);
        this.safeSet('role', res.role);

        this.roleSubject.next(res.role);
        this.nameSubject.next(res.name);
        this.fotoSubject.next(res.foto);
      })
    );
  }


  loadUser(idToken: string) {
    return this.http.post<any>('/auth/google/user', { idToken }).pipe(
      tap(user => {
        this.safeSet('email', user.email);
        this.safeSet('name', user.name);
        this.safeSet('foto', user.foto);
        this.safeSet('role', user.role);

        this.roleSubject.next(user.role);
        this.nameSubject.next(user.name);
        this.fotoSubject.next(user.foto);
      })
    );
  }


  logout() {
    this.safeClear();
    this.roleSubject.next(null);
    this.nameSubject.next(null);
    this.fotoSubject.next(null);
  }


  getRole() { return this.safeGet('role'); }
  getName() { return this.safeGet('name'); }
  getFoto() { return this.safeGet('foto'); }
  isLoggedIn() { return !!this.safeGet('access_token'); }


  // Return a canonical/normalized role string used across the app routing
  getCanonicalRole(): string | null {
    const raw = this.getRole();
    if (!raw) return null;
    const map: Record<string, string> = {
      'PortOfficer': 'PortAuthorityOfficer',
      'PortAuthorityOfficer': 'PortAuthorityOfficer',
      'ShippingRepresentative': 'ShippingAgentRepresentative',
      'ShippingAgentRepresentative': 'ShippingAgentRepresentative',
      'Admin': 'Admin',
      'LogisticsOperator': 'LogisticsOperator'
    };
    return map[raw] || raw;
  }
}
