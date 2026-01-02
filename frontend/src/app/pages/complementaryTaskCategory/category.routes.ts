import { Routes } from '@angular/router';

export const CATEGORY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./compontens/complementary-task-category-list/category-list.component')
        .then(m => m.CategoryListComponent)
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./compontens/complementary-task-category-create/category-create.component')
        .then(m => m.CategoryCreateComponent)
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./compontens/complementary-task-category-create/category-create.component')
      .then(m => m.CategoryCreateComponent)
  }
];
