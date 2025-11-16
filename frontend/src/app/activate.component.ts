// frontend/src/app/activate.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ActivationService } from '../app/activation.service';
import { AuthService } from '../../src/app/auth.service'; // your existing auth service
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-activate',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div *ngIf="loading">Validating activation link…</div>
    <div *ngIf="error" class="error">{{ error }}</div>
    <div *ngIf="ready">
      Redirecting to sign in to complete activation...
    </div>
  `
})
export class ActivateComponent implements OnInit {
  token = '';
  loading = true;
  error = '';
  ready = false;

  constructor(
    private route: ActivatedRoute,
    private activationService: ActivationService,
    private authService: AuthService,
    private router: Router,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      if (!this.token) {
        this.error = 'Activation token missing';
        this.loading = false;
        return;
      }

      this.activationService.validateToken(this.token).subscribe({
        next: (res: any) => {
          sessionStorage.setItem('activation_token', this.token);
          this.loading = false;
          this.ready = true;
          setTimeout(() => this.authService.redirectToGoogle(), 700);
        },
        error: (err) => {
          this.error = err.error?.error || 'Invalid or expired activation link';
          this.loading = false;
        }
      });
    });
  }

  setLanguage(lang: string) {
    this.translate.use(lang);
    localStorage.setItem('lang', lang);
  }
}
