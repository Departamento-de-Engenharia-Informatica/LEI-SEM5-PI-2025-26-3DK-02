import {Component, signal} from '@angular/core';
import {Router, RouterLink, RouterOutlet} from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { environment } from '../environments/environment';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { PrivacyPolicyDTO } from './privacy-policy/models/privacy-policy.dto';
import { PrivacyPolicyService } from './privacy-policy/services/privacy-policy.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    TranslateModule,
    RouterLink,
    MatIconModule,
    MatDividerModule
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App {
  protected readonly title = signal('frontend');
  mostrarModal = false;
  policy: PrivacyPolicyDTO | null = null;


  constructor(private translate: TranslateService, private authService: AuthService, private router: Router, private privacyPolicyService: PrivacyPolicyService) {
    translate.addLangs(['en', 'pt']);
    translate.setDefaultLang('en');
    translate.use('en');

    // Router events logging to help diagnose navigation/redirect issues
    this.router.events.subscribe((e:any) => {
      try {
        const name = e.constructor?.name || e.type;
        console.debug('[RouterEvent]', name, e);
      } catch {
        console.debug('[RouterEvent] event', e);
      }
    });

    // Detecta retorno do Google
    if (typeof window !== 'undefined') {
      this.handleGoogleCallback();
    }
   }

  login() {
    const clientId = '641993645473-k6qpngjvtk45tf7ias69pjav4enehd8c.apps.googleusercontent.com';
    const redirectUri = environment.frontendUrl;
    const scope = 'openid profile email';
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&prompt=consent`;
    window.location.href = authUrl;
  }

  logout() {
    localStorage.removeItem('userRole');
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
  try {
    console.log('handleGoogleCallback running');
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (!code) {
      console.log('No code in URL — nothing to do.');
      return;
    }
    console.log('OAuth code present:', code);

    // --- Recuperar activation token (aceitamos ambos nomes e storages) ---
    const activationToken =
      localStorage.getItem('activationToken') ||
      localStorage.getItem('activation_token') ||
      sessionStorage.getItem('activationToken') ||
      sessionStorage.getItem('activation_token');

    if (activationToken) {
      console.log('Detected activation token (will run activation flow).');

      // Primeiro: trocar code por idToken (se nécessaire)
      console.log('Exchanging code for idToken...');
      const idTokenRes = await fetch(`${environment.apiUrl}auth/google/exchange/idtoken`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code })
      });

      if (!idTokenRes.ok) {
        const err = await idTokenRes.text();
        console.error('Failed to exchange code for idToken:', err);
        alert('Failed to complete activation (exchange).');
        // limpa e vai para erro
        localStorage.removeItem('activationToken');
        sessionStorage.removeItem('activation_token');
        this.router.navigate(['/activation-error']);
        return;
      }

      const idTokenData = await idTokenRes.json();
      console.log('idToken received:', !!idTokenData?.idToken);

      // Complete activation
      const completeRes = await fetch(`${environment.apiUrl}auth/google/activation/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: activationToken,
          idToken: idTokenData.idToken
        })
      });

      const completeData = await completeRes.json();
      if (!completeRes.ok || !completeData?.success) {
        console.error('Activation complete failed:', completeData);
        alert(completeData?.error || 'Activation failed.');
        localStorage.removeItem('activationToken');
        sessionStorage.removeItem('activation_token');
        this.router.navigate(['/activation-error']);
        return;
      }

      console.log('Activation completed successfully');
      localStorage.removeItem('activationToken');
      sessionStorage.removeItem('activation_token');

      // Limpa o code da URL e redireciona para success
      window.history.replaceState({}, document.title, '/');
      this.router.navigate(['/activation-success']);
      return;
    }

    // ---- Normal login flow ----
    console.log('Normal login flow — exchanging code for tokens...');
    const res = await fetch(`${environment.apiUrl}auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('Server returned error on /auth/google:', err);
      alert('Login failed. See console for details.');
      // remove code param so we don't loop
      window.history.replaceState({}, document.title, '/');
      return;
    }

    const data = await res.json();
    console.log('Login response:', data);

    this.authService.setToken(
      data.access_token,
      data.refresh_token,
      data.name,
      data.email,
      data.foto,
      data.role,
      data.status
    );
    localStorage.setItem('userRole', data.role);
    console.log('Login feito com sucesso:', data.name);

    // limpa code do URL
    window.history.replaceState({}, document.title, '/');

    const returnUrl = localStorage.getItem('returnUrl');
    if (returnUrl) {
      localStorage.removeItem('returnUrl');
      this.router.navigate([returnUrl]);
    } else {
      this.router.navigate(['/dashboard']);
    }
  } catch (err) {
    console.error('Erro no handleGoogleCallback:', err);
    alert('Ocorreu um erro no login. Verifica o console.');
  }
}


  changeLanguage(lang: string) {
    this.translate.use(lang);
  }

  abrirModal(event?: Event) {
    event?.preventDefault();
    this.mostrarModal = true;
    this.privacyPolicyService
    .getCurrentPolicy()
    .subscribe((policy: any) => this.policy = policy);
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

   aceitarPolitica() {
  if (!this.policy) return;

  localStorage.setItem(
    'acceptedPrivacyPolicyVersion',
    String(this.policy.version)
  );

  this.mostrarModal = false;
}

}
