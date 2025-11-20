import { Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { ControlPanelComponent } from './pages/control-panel/controlpanel.component';

import { ActivateComponent } from './pages/activation/activate.component';
import { ActivationSuccessComponent } from './pages/activation/activation-success.component';
import { ActivationErrorComponent } from './pages/activation/activation-error.component';

import { AccessDeniedComponent } from './pages/access-denied/access-denied.component';
import { RoleGuard } from './guards/role.guard';

export const routes: Routes = [
  // Home
  { path: '', title: 'Port of Aberdeen', component: HomeComponent },

  // Activation
  { path: 'activate', title: 'Activate Account', component: ActivateComponent },
  { path: 'activation-success', title: 'Activation Successful', component: ActivationSuccessComponent },
  { path: 'activation-error', title: 'Activation Error', component: ActivationErrorComponent },

  // Control Panel
  {
    path: 'controlpanel',
    title: 'Control Panel',
    component: ControlPanelComponent,
    canActivate: [RoleGuard],
    data: {
      roles: [
        'Admin',
        'PortAuthorityOfficer',
        'ShippingAgentRepresentative',
        'LogisticsOperator'
      ]
    }
  },

  // ---------------------------------------------------------
  // PORT AUTHORITY OFFICER ROUTES 
  // ---------------------------------------------------------

  // Vessel Visit Notifications (Officer side + Agents)
  {
    path: 'vessel-visit-notifications',
    canActivate: [RoleGuard],
    data: { roles: ['ShippingAgentRepresentative', 'PortAuthorityOfficer'] },
    loadChildren: () =>
      import('./pages/vessel-visit-notifications/vessel-visit-notification.routes')
        .then((m) => m.VESSEL_VISIT_NOTIFICATION_ROUTES)
  },

  // Docks
  {
    path: 'docks',
    canActivate: [RoleGuard],
    data: { roles: ['PortAuthorityOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/docks/docks.routes').then((m) => m.DOCKS_ROUTES)
  },

  // Storage Areas
  {
    path: 'storage-areas',
    canActivate: [RoleGuard],
    data: { roles: ['PortAuthorityOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/storage-area/storage-area.routes').then((m) => m.STORAGE_AREA_ROUTES)
  },

  // Shipping Agents (organizations + representatives)
  {
    path: 'shipping-agents',
    canActivate: [RoleGuard],
    data: { roles: ['PortAuthorityOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/shipping-agent/shipping-agent.routes').then(
        (m) => m.SHIPPING_AGENT_ROUTES
      )
  },

  // Vessels (vessel records & vessel types)
  {
    path: 'vessels',
    canActivate: [RoleGuard],
    data: { roles: ['PortAuthorityOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/vessel/vessel.routes').then((m) => m.vesselsRoutes)
  },

  // ---------------------------------------------------------
  // LOGISTICS OPERATOR ROUTES 
  // ---------------------------------------------------------

  // Physical Resources
  {
    path: 'physical-resources',
    canActivate: [RoleGuard],
    data: { roles: ['LogisticsOperator', 'Admin'] },
    loadChildren: () =>
      import('./pages/physical-resources/physical-resources.routes').then(
        (m) => m.PHYSICAL_RESOURCE_ROUTES
      )
  },

  // Access Denied
  { path: 'access-denied', component: AccessDeniedComponent },

  // Fallback
  { path: '**', redirectTo: '' }
];
