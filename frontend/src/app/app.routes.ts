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
  
  { path: '**', redirectTo: '' }
];
