import { Routes } from '@angular/router';

export const VVE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/vve-list/vve-list.component')
        .then(m => m.VveListComponent)
  },

  {
    path: 'create',
    loadComponent: () =>
      import('./components/vve-create/vve-create.component')
        .then(m => m.VveCreateComponent)
  },
];
