import { Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { ControlPanelComponent } from './pages/control-panel/controlpanel.component';
import { AdminFunctionsComponent } from './admin-functions/admin-functions.component';

import { ActivateComponent } from './pages/activation/activate.component';
import { ActivationSuccessComponent } from './pages/activation/activation-success.component';
import { ActivationErrorComponent } from './pages/activation/activation-error.component';

import { AccessDeniedComponent } from './pages/access-denied/access-denied.component';
import { RoleGuard } from './guards/role.guard';

export const routes: Routes = [
  // =========================================================
  // PUBLIC ROUTES (NON-AUTHENTICATED)
  // =========================================================
  { path: '', title: 'Port of Aberdeen', component: HomeComponent },

  // Activation
  { path: 'activate', title: 'Activate Account', component: ActivateComponent },
  { path: 'activation-success', title: 'Activation Successful', component: ActivationSuccessComponent },
  { path: 'activation-error', title: 'Activation Error', component: ActivationErrorComponent },

  // =========================================================
  // COMMON AUTHENTICATED USER ROUTES
  // =========================================================

  // Dashboard / Control Panel (all authenticated users)
  {
    path: 'controlpanel',
    title: 'Control Panel',
    component: ControlPanelComponent,
    canActivate: [RoleGuard],
    data: {
      roles: ['Admin', 'PortOfficer', 'ShippingRepresentative', 'LogisticsOperator']
    }
  },

  // =========================================================
  // PORT AUTHORITY OFFICER ROUTES
  // =========================================================

  // Port Facilities - Vessel Types
  {
    path: 'vessel-types',
    canActivate: [RoleGuard],
    data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/vessel/vessel.routes').then((m) => m.vesselsRoutes)
  },

  // Port Facilities - Vessels
  {
    path: 'vessels',
    canActivate: [RoleGuard],
    data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/vessel/vessel.routes').then((m) => m.vesselsRoutes)
  },

  // Port Facilities - Docks
  {
    path: 'docks',
    canActivate: [RoleGuard],
    data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/docks/docks.routes').then((m) => m.DOCKS_ROUTES)
  },

  // Port Facilities - Storage Areas
  {
    path: 'storage-areas',
    canActivate: [RoleGuard],
    data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/storage-area/storage-area.routes').then((m) => m.STORAGE_AREA_ROUTES)
  },

  // Shipping Agents Management - Organizations & Representatives
  {
    path: 'shipping-agents',
    canActivate: [RoleGuard],
    data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/shipping-agent/shipping-agent.routes').then(
        (m) => m.SHIPPING_AGENT_ROUTES
      )
  },

  // Vessel Visit Notifications - Review (Port Officer)
  {
    path: 'vessel-visit-notifications-pa',
    canActivate: [RoleGuard],
    data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/vessel-visit-notifications/components/pa-vvn-list/pa-vv.routes')
        .then(m => m.PA_VVN_ROUTES)
  },

  // 3D Visualization - Port 3D View
  {
    path: 'port-3d',
    canActivate: [RoleGuard],
    data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/vessel/vessel.routes').then((m) => m.vesselsRoutes)
  },

  // Staff & Resources - Resource Summary
  {
    path: 'resource-summary',
    canActivate: [RoleGuard],
    data: { roles: ['PortOfficer', 'LogisticsOperator', 'Admin'] },
    loadChildren: () =>
      import('./pages/resource-summary/resource-summary.routes')
        .then((m) => m.RESOURCE_SUMMARY_ROUTES)
  },

  // Task Management - Complementary Task Categories
  {
    path: 'complementary-task-categories',
    title: 'Task Categories',
    //canActivate: [RoleGuard],
    //data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/complementaryTaskCategory/category.routes')
        .then((m) => m.CATEGORY_ROUTES)
  },

  // =========================================================
  // SHIPPING AGENT REPRESENTATIVE ROUTES
  // =========================================================

  // Vessel Visit Notifications - Create/Edit/Submit (Shipping Agent)
  {
    path: 'my-notifications',
    loadChildren: () =>
      import('./pages/vessel-visit-notifications/vvn.routes')
        .then((m) => m.VESSEL_VISIT_NOTIFICATION_ROUTES)
  },

  // Organization Notifications (view other representatives' notifications)
  {
    path: 'organization-notifications',
    canActivate: [RoleGuard],
    data: { roles: ['ShippingRepresentative', 'Admin'] },
    loadChildren: () =>
      import('./pages/vessel-visit-notifications/vvn.routes')
        .then((m) => m.VESSEL_VISIT_NOTIFICATION_ROUTES)
  },

  // =========================================================
  // LOGISTICS OPERATOR ROUTES
  // =========================================================

  // Staff & Resources - Staff Members
  {
    path: 'staff-members',
    canActivate: [RoleGuard],
    data: { roles: ['LogisticsOperator', 'Admin'] },
    loadChildren: () =>
      import('./pages/physical-resources/physical-resources.routes').then(
        (m) => m.PHYSICAL_RESOURCE_ROUTES
      )
  },

  // Staff & Resources - Physical Resources
  {
    path: 'physical-resources',
    canActivate: [RoleGuard],
    data: { roles: ['LogisticsOperator', 'Admin'] },
    loadChildren: () =>
      import('./pages/physical-resources/physical-resources.routes').then(
        (m) => m.PHYSICAL_RESOURCE_ROUTES
      )
  },

  // Complementary Tasks - Logging/Operational activities recorded during visits
  {
    path: 'complementary-tasks',
    title: 'Complementary Tasks',
    //canActivate: [RoleGuard],
    //data: { roles: ['LogisticsOperator', 'Admin'] },
    loadChildren: () => import('./pages/complementaryTask/complementary-task.routes').then(m => m.COMPLEMENTARY_TASK_ROUTES)
  },

  // Staff & Resources - Qualifications
  {
    path: 'qualifications',
    canActivate: [RoleGuard],
    data: { roles: ['LogisticsOperator', 'Admin'] },
    loadChildren: () =>
      import('./pages/physical-resources/physical-resources.routes').then(
        (m) => m.PHYSICAL_RESOURCE_ROUTES
      )
  },

  // Scheduling & Planning
  {
    path: 'scheduling',
    canActivate: [RoleGuard],
    data: { roles: ['LogisticsOperator', 'Admin'] },
    loadChildren: () =>
      import('./pages/physical-resources/physical-resources.routes').then(
        (m) => m.PHYSICAL_RESOURCE_ROUTES
      )
  },

  // 3D Visualization - Operations 3D View
  {
    path: 'operations-3d',
    canActivate: [RoleGuard],
    data: { roles: ['LogisticsOperator', 'Admin'] },
    loadChildren: () =>
      import('./pages/vessel/vessel.routes').then((m) => m.vesselsRoutes)
  },


  // =========================================================
  // ADMINISTRATOR ROUTES
  // =========================================================

  // User & Role Management - Users
  {
    path: 'users',
    title: 'User Management',
    canActivate: [RoleGuard],
    data: { roles: ['Admin'] },
    component: AdminFunctionsComponent
  },

  {
    path: 'vve',
    title: 'Vessel Visit Execution',
    loadChildren: () =>
      import('./pages/vessel-visit-execution/vve.routes').then(m => m.VVE_ROUTES)
  },

  {
    path: 'incidents',
    title: 'Operational Incidents',
    // canActivate: [RoleGuard],
    // data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/incident/incident.routes').then((m) => m.INCIDENT_ROUTES)
  },

  {
    path: 'incident-types',
    title: 'Incident Types',
    //canActivate: [RoleGuard],
    //data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/incident-types/incident-type.route').then((m) => m.INCIDENT_TYPE_ROUTES)
  },

  {
    path: 'operation-plans',
    title: 'Operation Plans',
    canActivate: [RoleGuard],
    data: { roles: ['PortOfficer', 'Admin'] },
    loadChildren: () =>
      import('./pages/operation-plan/operation-plan.routes').then((m) => m.OPERATION_PLAN_ROUTES)
  },


  // Access Control - Allowed Client Endpoints
  {
    path: 'access-control',
    canActivate: [RoleGuard],
    data: { roles: ['Admin'] },
    loadChildren: () =>
      import('./pages/vessel-visit-notifications/vvn.routes')
        .then((m) => m.VESSEL_VISIT_NOTIFICATION_ROUTES)
  },

  // GDPR Data Rights (Export, Rectification, Deletion)
  {
    path: 'data-rights',
    title: 'My Data Rights',
    canActivate: [RoleGuard],
    data: {
      roles: ['Admin', 'PortOfficer', 'ShippingRepresentative', 'LogisticsOperator']
    },
    loadChildren: () =>
      import('./pages/dataRights/data-rights.routes').then((m) => m.DATA_RIGHTS_ROUTES)
  },

  // Public Files - Public Shared Folder
  {
    path: 'public-files',
    canActivate: [RoleGuard],
    data: { roles: ['Admin'] },
    loadChildren: () =>
      import('./pages/vessel-visit-notifications/vvn.routes')
        .then((m) => m.VESSEL_VISIT_NOTIFICATION_ROUTES)
  },

  // Monitoring & Security
  {
    path: 'monitoring',
    canActivate: [RoleGuard],
    data: { roles: ['Admin'] },
    loadChildren: () =>
      import('./pages/vessel-visit-notifications/vvn.routes')
        .then((m) => m.VESSEL_VISIT_NOTIFICATION_ROUTES)
  },

  {
    path: 'balanced-distribution',
    canActivate: [RoleGuard],
    data: { roles: ['Admin'] },
    loadComponent: () =>
      import('./pages/balanced-distribution/balanced-distribution.component')
        .then((m) => m.BalancedDistributionComponent)
  },

  // Business Continuity (MBCO)
  {
    path: 'business-continuity',
    canActivate: [RoleGuard],
    data: { roles: ['Admin'] },
    loadChildren: () =>
      import('./pages/vessel-visit-notifications/vvn.routes')
        .then((m) => m.VESSEL_VISIT_NOTIFICATION_ROUTES)
  },

  // =========================================================
  // SYSTEM ROUTES
  // =========================================================

  // Access Denied
  { path: 'access-denied', component: AccessDeniedComponent },

  // Fallback
  { path: '**', redirectTo: '' }
];
