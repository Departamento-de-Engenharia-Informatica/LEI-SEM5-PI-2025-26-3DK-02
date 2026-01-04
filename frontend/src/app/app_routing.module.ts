import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AccessDeniedComponent } from './pages/access-denied/access-denied.component';
import { ActivateComponent } from './pages/activation/activate.component';
import { RoleGuard } from './guards/role.guard';

import { ControlPanelComponent } from './pages/control-panel/controlpanel.component';

const routes: Routes = [

  { path: '', redirectTo: 'controlpanel', pathMatch: 'full' },

  {
    path: 'controlpanel',
    component: ControlPanelComponent,
    canActivate: [RoleGuard],
    data: { roles: ['Admin','PortAuthorityOfficer','ShippingAgentRepresentative','LogisticsOperator'] }
  },

  {
    path: 'docks',
    canActivate: [RoleGuard],
    data: { roles: ['PortAuthorityOfficer','Admin'] },
    loadChildren: () => import('./pages/docks/docks.routes').then(m => m.DOCKS_ROUTES)
  },

  {
    path: 'storage-areas',
    canActivate: [RoleGuard],
    data: { roles: ['PortAuthorityOfficer','Admin'] },
    loadChildren: () => import('./pages/storage-area/storage-area.routes').then(m => m.STORAGE_AREA_ROUTES)
  },

  {
    path: 'vessel-visit-notifications',
    canActivate: [RoleGuard],
    data: { roles: ['ShippingAgentRepresentative','PortAuthorityOfficer'] },
    loadChildren: () =>
      import('./pages/vessel-visit-notifications/vvn.routes')
        .then(m => m.VESSEL_VISIT_NOTIFICATION_ROUTES)
  },

  {
    path: 'resource-summary',
    canActivate: [RoleGuard],
    data: { roles: ['Admin','PortAuthorityOfficer','LogisticsOperator'] },
    loadChildren: () =>
      import('./pages/resource-summary/resource-summary.routes')
        .then(m => m.RESOURCE_SUMMARY_ROUTES)
  },

  // 3D Port visualization page (moved out of iframe/embed)
  {
    path: 'port3d',
    canActivate: [RoleGuard],
    data: { roles: ['Admin','PortAuthorityOfficer','ShippingAgentRepresentative','LogisticsOperator'] },
    loadComponent: () => import('./port3d/port3d.component').then(m => m.Port3DComponent)
  },

  // Dev route (no guard) to allow testing the integrated Port3D without authentication
  {
    path: 'port3d-dev',
    loadComponent: () => import('./port3d/port3d.component').then(m => m.Port3DComponent)
  },

  // Balanced distribution (rebalance docks) - Port Authority feature
  {
    path: 'balanced-distribution',
    canActivate: [RoleGuard],
    data: { roles: ['Admin','PortAuthorityOfficer'] },
    loadComponent: () => import('./pages/balanced-distribution/balanced-distribution.component').then(m => m.BalancedDistributionComponent)
  },

  { path: 'access-denied', component: AccessDeniedComponent },
  { path: 'activate', component: ActivateComponent },

  { path: '**', redirectTo: 'controlpanel' }
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
