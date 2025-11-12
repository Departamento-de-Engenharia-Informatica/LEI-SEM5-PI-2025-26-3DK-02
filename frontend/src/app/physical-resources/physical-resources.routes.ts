import { Routes } from '@angular/router';
import { PhysicalResourceListComponent } from './components/physical-resource-list/physical-resource-list.component';
import { PhysicalResourceCreateComponent } from './components/physical-resources-create/physical-resource-create.component';
import { PhysicalResourceEditComponent } from './components/physical-resource-edit/physical-resource-edit.component';

export const PHYSICAL_RESOURCE_ROUTES: Routes = [
  { path: '', component: PhysicalResourceListComponent },
  { path: 'create', component: PhysicalResourceCreateComponent },
  { path: 'edit/:id', component: PhysicalResourceEditComponent }
];
