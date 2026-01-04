import { Routes } from '@angular/router';

export const DATA_RIGHTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Direitos de Dados (GDPR)',
    loadComponent: () =>
      import('./components/data-rights.component')
        .then(m => m.DataRightsComponent)
  }
];
