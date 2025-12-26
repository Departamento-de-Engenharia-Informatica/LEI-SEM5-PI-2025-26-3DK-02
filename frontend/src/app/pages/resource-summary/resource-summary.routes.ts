import { Routes } from '@angular/router';


export const RESOURCE_SUMMARY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./resource-summary.component')
        .then(m => m.ResourceSummaryComponent),
    data: { roles: ['LogisticsOperator', 'PortAuthorityOfficer', 'Admin'] }
  }
];

