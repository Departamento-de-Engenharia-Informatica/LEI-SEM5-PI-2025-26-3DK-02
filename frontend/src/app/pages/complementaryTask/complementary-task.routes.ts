import { Routes } from '@angular/router';

export const COMPLEMENTARY_TASK_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./compontens/complementary-task-list/complementary-task-list.component').then(m => m.ComplementaryTaskListComponent)
  },
  {
    path: 'create',
    loadComponent: () => import('./compontens/complementary-task-create/complementary-task-create.component').then(m => m.ComplementaryTaskCreateComponent)
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./compontens/complementary-task-create/complementary-task-create.component').then(m => m.ComplementaryTaskCreateComponent)
  }
];
