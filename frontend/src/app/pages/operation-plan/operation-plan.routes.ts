import { Routes } from '@angular/router';

import { OperationPlanListComponent } from './components/operation-plan-list/operation-plan-list.component';
import { OperationPlanCreateComponent } from './components/operation-plan-create/operation-plan-create.component';
import { OperationPlansResolver } from './components/operation-plan-list/operation-plans.resolve';


export const OPERATION_PLAN_ROUTES: Routes = [
  {
    path: '',
    component: OperationPlanListComponent,
    title: 'Lista de Planos de Operação',
      resolve: {
        plans: OperationPlansResolver
    }
  },
  {
    path: 'create',
    component: OperationPlanCreateComponent,
    title: 'Criar Novo Plano'
  }
];
