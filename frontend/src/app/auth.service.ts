import {Injectable, signal} from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _token = signal<string | null>(null);
  private _userName = signal<string | null>(null);
  private _email = signal<string | null>(null);
  private _foto = signal<string | null>(null);
  private _role = signal<string | null>(null);

  setToken(token: string, userName: string | null, email: string | null, foto: string | null, role: string | null) {
    this._token.set(token);
    this._userName.set(userName);
    this._email.set(email);
    this._foto.set(foto);
    this._role.set(role);
  }

  get token(): string | null {
    return this._token();
  }

  get isLoggedIn(): boolean {
    return !!this._token();
  }

  get userName(): string | null {
    return this._userName();
  }

  logout() {
    this._token.set(null);
    this._userName.set(null);
  }

  get email(): string | null{
    return this._email();
  }

  get foto(): string | null{
    return this._foto();
  }

  get role(): string | null{
    return this._role();
  }
}
