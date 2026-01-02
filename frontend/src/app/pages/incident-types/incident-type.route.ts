// app.routes.ts (ou incident-type.routes.ts)
import { Routes } from '@angular/router';
import { IncidentTypeListComponent } from './component/incident-type-list/incident-type-list.component';
import { IncidentTypeCreateComponent } from './component/incident-type-create/incident-type-create.component';

export const INCIDENT_TYPE_ROUTES: Routes = [
  {
    path: '',
    component: IncidentTypeListComponent
  },
  {
    path: 'create',
    component: IncidentTypeCreateComponent
  },
  {
    path: 'edit/:id',
    component: IncidentTypeCreateComponent // Reutilizar para edit
  }
];
