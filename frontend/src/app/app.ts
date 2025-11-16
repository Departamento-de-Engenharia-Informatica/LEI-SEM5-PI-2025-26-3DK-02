import {Component, signal} from '@angular/core';
import {Router, RouterLink, RouterOutlet} from '@angular/router';
import { CommonModule } from '@angular/common';
import { Port3DComponent } from './port3d/port3d.component';
import { AuthService } from './auth.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { ScheduleViewerComponent } from './schedule-viewer/schedule-viewer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    Port3DComponent,
    TranslateModule,
    RouterLink,
    ScheduleViewerComponent
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App {
  protected readonly title = signal('frontend');
  mostrarModal = false;

  constructor(private translate: TranslateService, private authService: AuthService, private router: Router) {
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

      console.log('Login feito com sucesso:', data.name);

      const returnUrl = localStorage.getItem('returnUrl');
      if (returnUrl) {
        localStorage.removeItem('returnUrl');
        setTimeout(() => {
          this.router.navigate([returnUrl]);
        }, 100);
      } else {
        window.history.replaceState({}, document.title, '/');
      }
    } catch (err) {
      console.error('Erro ao trocar code por token', err);
    }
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
    const current = this.router.url.split('?')[0].split('#')[0];
    const isOnHome = current === '/' || current === '' || current.startsWith('/home');

    if (!isOnHome) {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => {
          this.waitForAndScroll(sectionId, 5000);
        }, 200);
      });
      return;
    }

    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        this.scrollElementIntoViewWithOffset(el);
      } else {
        this.waitForAndScroll(sectionId, 5000);
      }
    }, 100);
  }

   private waitForAndScroll(sectionId: string, timeoutMs = 3000, intervalMs = 100) {
    const start = Date.now();
    const tryFind = () => {
      const el = document.getElementById(sectionId);
      if (el) {
        this.scrollElementIntoViewWithOffset(el);
        return;
      }
      if (Date.now() - start > timeoutMs) return;
      setTimeout(tryFind, intervalMs);
    };
    tryFind();
  }

   private scrollElementIntoViewWithOffset(el: HTMLElement) {
     try {
       const header = document.querySelector('.main-header') as HTMLElement | null;
       const headerHeight = header ? header.offsetHeight : 0;

       el.scrollIntoView({ behavior: 'smooth', block: 'start' });

       setTimeout(() => {
         const currentScroll = window.pageYOffset;
         const targetScroll = Math.max(0, currentScroll - headerHeight - 20);
         window.scrollTo({ top: targetScroll, behavior: 'smooth' });
       }, 50);
     } catch (e) {
       el.scrollIntoView({ behavior: 'auto', block: 'start' });
     }
   }

   menuAberto = false;

   toggleUserMenu() {
     this.menuAberto = !this.menuAberto;
   }
}
