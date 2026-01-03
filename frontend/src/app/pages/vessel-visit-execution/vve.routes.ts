import { Routes } from '@angular/router';
import { VveBerthEditComponent } from './components/vve-edit-berth/vve-edit-berth.component';
import { VveOperationsComponent } from './components/vve-operations/vve-operations.component';

export const VVE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/vve-list/vve-list.component')
        .then(m => m.VveListComponent)
  },

  {
    path: 'create',
    loadComponent: () =>
      import('./components/vve-create/vve-create.component')
        .then(m => m.VveCreateComponent)
  },

  {
    path: ':id/berth',
    component: VveBerthEditComponent
  },

  // NOVA ROTA AQUI:
  { path: 'vve/:id/operations', component: VveOperationsComponent },
];

