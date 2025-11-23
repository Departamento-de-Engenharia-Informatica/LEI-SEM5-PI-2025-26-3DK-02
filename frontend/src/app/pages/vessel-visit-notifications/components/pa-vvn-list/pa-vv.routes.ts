import { Routes } from '@angular/router';

export const PA_VVN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pa-vvn-list.component')
        .then(m => m.PaVvnListComponent)
  }
];
