import { Routes } from '@angular/router';

// Routes for the Storage Areas feature
export const STORAGE_AREA_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../storage-area/storage-area-list/storage-area-list.component')
        .then(m => m.StorageAreaListComponent),
    data: { roles: ['PortAuthorityOfficer'] } // for future guards
  },
  {
    path: 'create',
    loadComponent: () =>
      import('../storage-area/storage-area-create/storage-area-create.component')
        .then(m => m.StorageAreaCreateComponent),
    data: { roles: ['PortAuthorityOfficer'] }
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('../storage-area/storage-area-edit/storage-area-edit.component')
        .then(m => m.StorageAreaEditComponent),
    data: { roles: ['PortAuthorityOfficer'] }
  }
];
