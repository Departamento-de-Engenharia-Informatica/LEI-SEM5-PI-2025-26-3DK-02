import { Routes } from '@angular/router';

export const DATA_RIGHTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/data-rights.component')
        .then(m => m.DataRightsComponent)
  }
];
