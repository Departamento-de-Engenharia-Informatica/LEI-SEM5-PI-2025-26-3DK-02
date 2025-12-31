import { Routes } from '@angular/router';

export const INCIDENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./compontens/incident-list/incident-list.component')
        .then(m => m.IncidentListComponent)
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./compontens/incident-create/incident-create.component')
        .then(m => m.IncidentCreateComponent)
  }
];
