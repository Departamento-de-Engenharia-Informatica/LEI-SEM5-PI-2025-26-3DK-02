import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    // Use SSR (Server) at request-time for dynamic/parameterized routes instead of prerendering.
    // Prerender requires getPrerenderParams for any route with parameters (e.g. edit/:id).
    renderMode: RenderMode.Server
  }
];
