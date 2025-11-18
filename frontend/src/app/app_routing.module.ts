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
    loadChildren: () => import('./pages/vessel-visit-notifications/vessel-visit-notification.routes')
      .then(m => m.VESSEL_VISIT_NOTIFICATION_ROUTES)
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
