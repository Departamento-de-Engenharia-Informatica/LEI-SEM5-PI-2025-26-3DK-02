import { Routes } from '@angular/router';

// ✅ Define all routes for Vessel Visit Notifications
export const VESSEL_VISIT_NOTIFICATION_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/vvn-list/vessel-visit-list.component').then(
        (m) => m.VesselVisitListComponent
      ),
    data: { roles: ['ShippingAgentRepresentative', 'PortAuthorityOfficer'] }
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./components/vvn-create/vessel-visit-create.component').then(
        (m) => m.VesselVisitCreateComponent
      ),
    data: { roles: ['ShippingAgentRepresentative'] }
  }
];
