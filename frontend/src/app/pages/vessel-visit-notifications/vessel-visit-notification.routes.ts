import { Routes } from '@angular/router';

export const VESSEL_VISIT_NOTIFICATION_ROUTES: Routes = [

  {
    path: 'create',
    loadComponent: () =>
      import('./components/vvn-create/vvn-create.component')
        .then(m => m.VvnCreateComponent)
  }
];
