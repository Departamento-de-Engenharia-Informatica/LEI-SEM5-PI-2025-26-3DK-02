import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-access-denied',
  templateUrl: './access-denied.component.html',
  styleUrls: ['./access-denied.component.scss']
})
export class AccessDeniedComponent {
  userRole: string | null;
  userEmail: string | null;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
    this.userRole = this.authService.role;
    this.userEmail = this.authService.email;
  }

  goBack(): void {
    this.router.navigate(['/controlpanel']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
