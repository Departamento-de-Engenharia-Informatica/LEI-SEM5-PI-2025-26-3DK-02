import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { OAuthService, AuthConfig } from 'angular-oauth2-oidc';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private isBrowser: boolean;

  constructor(
    private oauthService: OAuthService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  initOAuth(): void {
    if (!this.isBrowser) return;

    const authConfig: AuthConfig = {
      issuer: 'https://accounts.google.com',
      redirectUri: window.location.origin + '/',
      clientId: '641993645473-hlnms5i6arotb9i71suj8ahpfr3fri4n.apps.googleusercontent.com',
      responseType: 'code',
      scope: 'openid profile email',
      showDebugInformation: true,
      strictDiscoveryDocumentValidation: false,
    };

    this.oauthService.configure(authConfig);
    this.oauthService.loadDiscoveryDocumentAndTryLogin();
  }

  login(): void {
    if (this.isBrowser) this.oauthService.initCodeFlow();
  }

  logout(): void {
    if (this.isBrowser) this.oauthService.logOut();
  }

  get token(): string | null {
    return this.isBrowser ? this.oauthService.getAccessToken() : null;
  }

  get isLoggedIn(): boolean {
    return this.isBrowser ? this.oauthService.hasValidAccessToken() : false;
  }
}
