import { Routes } from '@angular/router';
import { VesselListComponent } from '../vessel/components/vessel-list/vessel-list.component';
import { VesselCreateComponent } from '../vessel/components/vessel-create/vessel-create.component';
import { VesselEditComponent } from '../vessel/components/vessel-edit/vessel-edit.component';

export const vesselsRoutes: Routes = [
  { path: '', component: VesselListComponent },
  { path: 'create', component: VesselCreateComponent },
  { path: 'edit/:id', component: VesselEditComponent }
];
