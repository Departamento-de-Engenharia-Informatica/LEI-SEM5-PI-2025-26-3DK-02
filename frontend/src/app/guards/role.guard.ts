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
    // Use AuthService helper (safe) to check login
    let loggedIn = false;
    try {
      const maybe = (this.auth as any).isLoggedIn;
      loggedIn = typeof maybe === 'function' ? !!maybe.call(this.auth) : !!maybe;
    } catch {
      loggedIn = false;
    }

    if (!loggedIn) {
      console.debug('[RoleGuard] not logged in — redirecting to /');
      this.router.navigate(['/']);
      return false;
    }

    // 2 — Roles da rota
    const allowedRoles = route.data['roles'] as string[] | undefined;

    // 3 — Role atual: prefer the canonical role from AuthService
    let userRole: string | null = null;
    try {
      const maybeCanonical = (this.auth as any).getCanonicalRole;
      if (typeof maybeCanonical === 'function') {
        userRole = maybeCanonical.call(this.auth);
      } else if (typeof (this.auth as any).getRole === 'function') {
        userRole = (this.auth as any).getRole();
      } else {
        userRole = null;
      }
    } catch {
      userRole = null;
    }

    if (!userRole) {
      console.debug('[RoleGuard] userRole not found, redirecting to /access-denied', { userRole });
      this.router.navigate(['/access-denied']);
      return false;
    }

    // 4 — Role não permitido
    if (allowedRoles && !allowedRoles.includes(userRole)) {
      console.debug('[RoleGuard] role not allowed — redirecting to /access-denied', { userRole, allowedRoles });
      this.router.navigate(['/access-denied']);
      return false;
    }

    return true;
  }

}
