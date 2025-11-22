import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const authHeaderInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  
  // Only run in browser
  if (!isPlatformBrowser(platformId)) {
    return next(req);
  }

  // Read user info from localStorage
  const email = localStorage.getItem('email');
  const name = localStorage.getItem('userName') || localStorage.getItem('name');
  const role = localStorage.getItem('role');

  // Clone request and add custom headers if data exists
  if (email || name || role) {
    req = req.clone({
      setHeaders: {
        ...(email ? { 'X-User-Email': email } : {}),
        ...(name ? { 'X-User-Name': name } : {}),
        ...(role ? { 'X-User-Role': role } : {})
      }
    });
  }

  return next(req);
};
