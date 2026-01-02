import { Routes } from '@angular/router';
import { IncidentTypeListComponent } from './component/incident-type-list/incident-type-list.component';

export const INCIDENT_TYPE_ROUTES: Routes = [
  {
    path: '',
    component: IncidentTypeListComponent
  }
];
