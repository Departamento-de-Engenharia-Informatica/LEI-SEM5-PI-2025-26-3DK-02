import { Routes } from '@angular/router';
import { provideRouter } from '@angular/router';

// exportado como constante para lazy-load
export const DOCKS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../docks/components/dock-list/dock-list.component').then(m => m.DockListComponent),
    data: { roles: ['PortAuthorityOfficer'] } // hook para o guard futuro
  },
  {
    path: 'create',
    loadComponent: () =>
      import('../docks//components/dock-create/dock-create.component').then(m => m.DockCreateComponent),
    data: { roles: ['PortAuthorityOfficer'] }
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('../docks//components/dock-edit/dock-edit.component').then(m => m.DockEditComponent),
    data: { roles: ['PortAuthorityOfficer'] }
  }/*,
  {
    path: ':id',
    loadComponent: () =>
      import('../docks//components/dock-details/dock-details.component').then(m => m.DockDetailsComponent),
    data: { roles: ['PortAuthorityOfficer'] }
  }*/
];
