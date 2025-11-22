import { Routes } from '@angular/router';

export const VESSEL_VISIT_NOTIFICATION_ROUTES: Routes = [
  {
    path: '',   // DEFAULT route for /vvn
    loadComponent: () =>
      import('./components/vvn-list/vvn-list.component')
        .then(m => m.VvnListComponent)
  },

  {
    path: 'create',
    loadComponent: () =>
      import('./components/vvn-create/vvn-create.component')
        .then(m => m.VvnCreateComponent)
  },
  {
  path: 'edit/:id',
  loadComponent: () =>
    import('./components/vvn-edit/vvn-edit.component')
      .then(m => m.VvnEditComponent)
},
{
  path: 'view/:id',
  loadComponent: () =>
    import('./components/vvn-view/vvn-view.component')
      .then(m => m.VvnViewComponent)
}
];
