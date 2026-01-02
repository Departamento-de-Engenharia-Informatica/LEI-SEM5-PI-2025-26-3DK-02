import { Routes } from '@angular/router';

export const INCIDENT_TYPE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./component/incident-type-list/incident-type-list.component')
        .then(m => m.IncidentTypeListComponent)
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./component/incident-type-create/incident-type-create.component')
        .then(m => m.IncidentTypeCreateComponent)
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./component/incident-type-create/incident-type-create.component')
        .then(m => m.IncidentTypeCreateComponent)
  }
];
