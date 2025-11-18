import { Routes } from '@angular/router';
import { VesselListComponent } from './components/vessel-list/vessel-list.component';
import { VesselCreateComponent } from './components/vessel-create/vessel-create.component';
import { VesselEditComponent } from './components/vessel-edit/vessel-edit.component';

export const vesselsRoutes: Routes = [
  { path: '', component: VesselListComponent },
  { path: 'create', component: VesselCreateComponent },
  { path: 'edit/:id', component: VesselEditComponent }
];
