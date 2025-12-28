// typescript
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../app/services/auth.service';

// Apenas anexar o header às chamadas para a API do backend (proxy /api)
const apiBasePrefix = '/api';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Faz cast para any para suportar diferentes implementações de AuthService no repo
  const auth = inject(AuthService) as unknown as any;

  // Suporta múltiplas formas de obter o token (getAccessToken(), token getter, accessToken localStorage wrapper)
  let token: string | null | undefined = null;
  try {
    if (typeof auth?.getAccessToken === 'function') {
      token = auth.getAccessToken();
    } else if (typeof auth?.token !== 'undefined') {
      token = auth.token;
    } else if (typeof auth?.getToken === 'function') {
      token = auth.getToken();
    } else {
      // fallback: tenta buscar do localStorage (seguro apenas em browser)
      try { token = localStorage.getItem('access_token') || localStorage.getItem('accessToken'); } catch { token = null; }
    }
  } catch {
    token = null;
  }

  // Anexa apenas a chamadas para /api (proxy para backend). Evita anexar a imagens/hosts externos.
  const isApiCall = req.url.startsWith(apiBasePrefix) || req.url.includes(`/${apiBasePrefix}/`);
  if (!isApiCall) {
    return next(req);
  }

  // Se houver token, anexa Authorization
  if (token) {
    const authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });

    return next(authReq);
  }

  // Ambiente de desenvolvimento: tentar usar headers de fallback se existirem
  // (o backend RoleRequirement aceita X-User-Name / X-User-Email / X-User-Role)
  try {
    const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (isLocalhost) {
      const devName = localStorage.getItem('name') || localStorage.getItem('userName') || '';
      const devEmail = localStorage.getItem('email') || '';
      const devRole = localStorage.getItem('role') || '';

      if (devName || devEmail || devRole) {
        let headers = req.headers
        if (devName) headers = headers.set('X-User-Name', devName);
        if (devEmail) headers = headers.set('X-User-Email', devEmail);
        if (devRole) headers = headers.set('X-User-Role', devRole);

        const devReq = req.clone({ headers });
        return next(devReq);
      }
    }
  } catch {
    // ignore and continue
  }

  // Nenhum token e sem headers de dev: prosseguir sem alterações
  return next(req);
};
