import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { ControlPanelComponent } from './pages/control-panel/controlpanel.component';

export const routes: Routes = [
  { path: '', title: 'Port of Aberdeen', component: HomeComponent },
  { path: 'controlpanel', title: 'Control Panel', component: ControlPanelComponent }
];
