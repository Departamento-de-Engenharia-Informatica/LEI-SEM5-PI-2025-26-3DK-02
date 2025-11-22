import { Routes } from '@angular/router';

export const VESSEL_VISIT_NOTIFICATION_ROUTES: Routes = [

  // DEFAULT → Shipping Representative List
  {
    path: '',
    loadComponent: () =>
      import('./components/rep-vvn-list/rep-vvn-list.component')
        .then(m => m.VvnListComponent)
  },

  {
    path: 'create',
    loadComponent: () =>
      import('./components/vvn-create/vvn-create.component')
        .then(m => m.VvnCreateComponent)
  }/*,

  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./components/vvn-edit/vvn-edit.component')
        .then(m => m.VvnEditComponent)
  }*/
];
