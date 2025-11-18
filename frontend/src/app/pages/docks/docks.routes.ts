import { Routes } from '@angular/router';
import { provideRouter } from '@angular/router';

// exportado como constante para lazy-load
export const DOCKS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/dock-list/dock-list.component').then(m => m.DockListComponent),
    data: { roles: ['PortAuthorityOfficer'] } // hook para o guard futuro
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./components/dock-create/dock-create.component').then(m => m.DockCreateComponent),
    data: { roles: ['PortAuthorityOfficer'] }
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./components/dock-edit/dock-edit.component').then(m => m.DockEditComponent),
    data: { roles: ['PortAuthorityOfficer'] }
  }
];
