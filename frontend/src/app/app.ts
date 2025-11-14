import {Component, HostListener, signal} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Port3DComponent } from './port3d/port3d.component';
import { AuthService } from './auth.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    Port3DComponent,
    TranslateModule
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App {
  protected readonly title = signal('frontend');
  mostrarModal = false;

  constructor(private translate: TranslateService, private authService: AuthService) {
    translate.addLangs(['en', 'pt']);
    translate.setDefaultLang('en');
    translate.use('en');

    // Detecta retorno do Google
    if (typeof window !== 'undefined') {
      this.handleGoogleCallback();
    }
  }

  login() {
    const clientId = '641993645473-k6qpngjvtk45tf7ias69pjav4enehd8c.apps.googleusercontent.com';
    const redirectUri = 'http://localhost:4200/';
    const scope = 'openid profile email';
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&prompt=consent`;
    window.location.href = authUrl;
  }

  logout() {
    this.authService.logout();
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn;
  }

  get userName(): string | null {
    return this.authService.userName;
  }

  get email(): string | null {
    return this.authService.email;
  }

  get foto(): string | null{
    return this.authService.foto;
  }

  get role(): string | null {
    return this.authService.role;
  }

  get status(): string | null {
    return this.authService.status;
  }

  async handleGoogleCallback() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (!code) return;

    try {
      // Chama apenas o endpoint principal que já faz toda a troca
      const res = await fetch('http://localhost:5001/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error);
        return;
      }

      // Usa o retorno do backend (já contém user info)
      this.authService.setToken(
        data.access_token,    // token interno
        data.refresh_token,   // refresh token interno
        data.name,
        data.email,
        data.foto,
        data.role,
        data.status
      );

      // Limpa query string do URL
      window.history.replaceState({}, document.title, '/');

      console.log('Login feito com sucesso:', data.name);
    } catch (err) {
      console.error('Erro ao trocar code por token', err);
    }
  }

  parseUserNameFromIdToken(idToken: string): string | null {
    if (!idToken) return null;
    const payload = JSON.parse(atob(idToken.split('.')[1]));
    return payload.name || null;
  }
  changeLanguage(lang: string) {
    this.translate.use(lang);
  }

  abrirModal(event?: Event) {
    event?.preventDefault();
    this.mostrarModal = true;
  }

  fecharModal() {
    this.mostrarModal = false;
  }

  fecharModalFora(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('modal')) {
      this.fecharModal();
    }
  }

  scrollToSection(sectionId: string) {
    const element = document.getElementById(sectionId);
    element?.scrollIntoView({ behavior: 'smooth' });
  }

  menuAberto = false;

  toggleUserMenu() {
    this.menuAberto = !this.menuAberto;
  }

  irParaPainel() {
    // Aqui fazes a navegação
    this.scrollToSection('user-info'); // ou router.navigate(['/painel'])
    this.menuAberto = false;
  }


}
