import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ThreeSceneComponent } from './three-scene/three-scene';
import { AuthService } from './auth.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    ThreeSceneComponent,
    TranslateModule
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App {
  protected readonly title = signal('frontend');

  mostrarModal = false;

  constructor(private translate: TranslateService, private AuthService: AuthService) {
    translate.addLangs(['en', 'pt']);
    translate.setDefaultLang('en');
    translate.use('en'); // ou 'pt'
    if (typeof window !== 'undefined') {
      this.AuthService.initOAuth();
    }
  }
  
  login() {
    this.AuthService.login();
  }

  logout() {
    this.AuthService.logout();
  }

  get isLoggedIn(): boolean {
    return this.AuthService.isLoggedIn;
  }

  get userName(): string | null {
    const claims = this.AuthService['oauthService']?.getIdentityClaims() as any;
    return claims ? claims.name : null;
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
}
