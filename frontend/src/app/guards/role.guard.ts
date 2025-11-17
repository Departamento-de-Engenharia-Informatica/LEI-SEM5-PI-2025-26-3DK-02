import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {

    // 1 — Verificar login
    if (!this.auth.isLoggedIn) {
      this.router.navigate(['/']);
      return false;
    }

    // 2 — Roles da rota
    const allowedRoles = route.data['roles'] as string[] | undefined;

    // 3 — Role atual
    const userRole = this.auth.getCurrentRole();

    if (!userRole) {
      this.router.navigate(['/access-denied']);
      return false;
    }

    // 4 — Role não permitido
    if (allowedRoles && !allowedRoles.includes(userRole)) {
      this.router.navigate(['/access-denied']);
      return false;
    }

    return true;
  }

}
