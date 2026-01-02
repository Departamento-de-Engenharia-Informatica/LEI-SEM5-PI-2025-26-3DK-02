import { Routes } from '@angular/router';

export const INCIDENT_TYPE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./component/incident-type-list/incident-type-list.component')
        .then(m => m.IncidentTypeListComponent)
  },

];
