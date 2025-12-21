import { Inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../environments/environment.prod';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private API_BASE = environment.apiUrl.replace(/\/$/, '');
  private isBrowser: boolean;

  // Tokens
  private _token = signal<string | null>(null);
  private _refreshToken = signal<string | null>(null);

  // Dados do usuário
  private _userName = signal<string | null>(null);
  private _email = signal<string | null>(null);
  private _foto = signal<string | null>(null);
  private _role = signal<string | null>(null);
  private _status = signal<string | null>(null);

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private http: HttpClient
  ) {
    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      const token = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');
      const userName = localStorage.getItem('userName');
      const email = localStorage.getItem('email');
      const foto = localStorage.getItem('foto');
      const role = localStorage.getItem('role');
      const status = localStorage.getItem('status');

      this._token.set(token);
      this._refreshToken.set(refreshToken);
      this._userName.set(userName || null);
      this._email.set(email || null);
      this._foto.set(foto || null);
      this._role.set(role || null);
      this._status.set(status || null);
    }
  }

  // --------------------------------------------------------------------------
  // SET TOKENS
  // --------------------------------------------------------------------------

  setToken(
    token: string,
    refreshToken: string,
    userName: string | null,
    email: string | null,
    foto: string | null,
    role: string | null,
    status: string | null
  ) {
    this._token.set(token);
    this._refreshToken.set(refreshToken);
    this._userName.set(userName);
    this._email.set(email);
    this._foto.set(foto);
    this._role.set(role);
    this._status.set(status);

    if (this.isBrowser) {
      localStorage.setItem('accessToken', token);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('userName', userName || '');
      localStorage.setItem('email', email || '');
      localStorage.setItem('foto', foto || '');
      localStorage.setItem('role', role || '');
      localStorage.setItem('status', status || '');
    }
  }

  // --------------------------------------------------------------------------
  // GETTERS
  // --------------------------------------------------------------------------

  get token(): string | null {
    return this._token();
  }

  get refreshToken(): string | null {
    return this._refreshToken();
  }

  get isLoggedIn(): boolean {
    return !!this._token();
  }

  get userName(): string | null {
    return this._userName();
  }

  get email(): string | null {
    return this._email();
  }

  get foto(): string | null {
    return this._foto();
  }

  get role(): string | null {
    return this._role();
  }

  get status(): string | null {
    return this._status();
  }


  getRole(): string {
    return this._role() ?? '';
  }

  getCurrentRole(): string {
    return this._role() ?? '';
  }


  logout() {
    this._token.set(null);
    this._refreshToken.set(null);
    this._userName.set(null);
    this._email.set(null);
    this._foto.set(null);
    this._role.set(null);
    this._status.set(null);

    if (this.isBrowser) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('userName');
      localStorage.removeItem('email');
      localStorage.removeItem('foto');
      localStorage.removeItem('role');
      localStorage.removeItem('status');
    }
  }

  async refreshAccessToken(): Promise<void> {
    const token = this._refreshToken();
    if (!token) return;

    try {
      const response: any = await lastValueFrom(
        this.http.post(`${this.API_BASE}/auth/google/refresh`, { refreshToken: token })
      );

      this.setToken(
        response.access_token,
        response.refresh_token,
        this._userName(),
        this._email(),
        this._foto(),
        this._role(),
        this._status()
      );
    } catch (err) {
      this.logout();
    }
  }

  async loginWithGoogle(code: string) {
    const result: any = await lastValueFrom(
      this.http.post(`${this.API_BASE}/auth/google`, { code })
    );

    this.setToken(
      result.access_token,
      result.refresh_token,
      result.name,
      result.email,
      result.foto,
      result.role,
      result.status
    );

    this.handleActivationFlow(result);

    return result;
  }


  async callWithRefresh<T>(request: () => Promise<T>): Promise<T> {
    try {
      return await request();
    } catch (err: any) {
      if (err.status === 401) {
        await this.refreshAccessToken();
        return request();
      }
      throw err;
    }
  }

  handleActivationFlow(tokenData: any) {
    const idToken =
      tokenData.idToken ||
      tokenData.IdToken ||
      tokenData.id_token;

    const activationToken = sessionStorage.getItem('activation_token');

    if (!activationToken) return;

    this.http.post(`${this.API_BASE}/auth/google/activation/complete`, {
      token: activationToken,
      idToken
    }).subscribe({
      next: () => {
        sessionStorage.removeItem('activation_token');
      },
      error: () => {
        sessionStorage.removeItem('activation_token');
      }
    });
  }


  redirectToGoogle() {
    const clientId = '641993645473-k6qpngjvtk45tf7ias69pjav4enehd8c.apps.googleusercontent.com';
    const redirectUri = environment.frontendUrl;

    const googleAuthUrl =
      'https://accounts.google.com/o/oauth2/v2/auth?' +
      `client_id=${clientId}&` +
      `redirect_uri=${redirectUri}&` +
      'response_type=code&' +
      'scope=openid%20email%20profile';

    window.location.href = googleAuthUrl;
  }
}
