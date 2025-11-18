import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { ControlPanelComponent } from './pages/control-panel/controlpanel.component';

import { ActivateComponent } from './pages/activation/activate.component';
import { ActivationSuccessComponent } from './pages/activation/activation-success.component';
import { ActivationErrorComponent } from './pages/activation/activation-error.component';

export const routes: Routes = [
  { path: '', title: 'Port of Aberdeen', component: HomeComponent },

  { path: 'activate', title: 'Activate Account', component: ActivateComponent },
  { path: 'activation-success', title: 'Activation Successful', component: ActivationSuccessComponent },
  { path: 'activation-error', title: 'Activation Error', component: ActivationErrorComponent },

  { path: 'controlpanel', title: 'Control Panel', component: ControlPanelComponent },
  {
      path: 'docks',
      loadChildren: () => import('./pages/docks/docks.routes').then(m => m.DOCKS_ROUTES)
    },
    {
      path: 'shipping-agents',
      loadChildren: () => import('./pages/shipping-agent/shipping-agent.routes').then(m => m.SHIPPING_AGENT_ROUTES)
    },
    {
      path: 'vessels',
      loadChildren: () => import('./pages/vessel/vessel.routes').then(m => m.vesselsRoutes)
    },
    {
      path: 'physical-resources',
      loadChildren: () => import('./pages/physical-resources/physical-resources.routes').then(m => m.PHYSICAL_RESOURCE_ROUTES)
    },
     {
      path: 'storage-areas',
      loadChildren: () => import('./pages/storage-area/storage-area.routes').then(m => m.STORAGE_AREA_ROUTES)
    },

    

  { path: '**', redirectTo: '' }
];
