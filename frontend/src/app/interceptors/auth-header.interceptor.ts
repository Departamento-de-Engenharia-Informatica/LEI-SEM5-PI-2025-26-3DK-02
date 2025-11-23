import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const authHeaderInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  
  // Only run in browser
  if (!isPlatformBrowser(platformId)) {
    return next(req);
  }

  // Read JWT access token and user info from localStorage
  const accessToken = localStorage.getItem('accessToken');
  const email = localStorage.getItem('email');
  const name = localStorage.getItem('userName') || localStorage.getItem('name');
  const role = localStorage.getItem('role');

  // Clone request and add Authorization header with JWT token if available
  if (accessToken || email || name || role) {
    req = req.clone({
      setHeaders: {
        ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {}),
        ...(email ? { 'X-User-Email': email } : {}),
        ...(name ? { 'X-User-Name': name } : {}),
        ...(role ? { 'X-User-Role': role } : {})
      }
    });
  }

  return next(req);
};
