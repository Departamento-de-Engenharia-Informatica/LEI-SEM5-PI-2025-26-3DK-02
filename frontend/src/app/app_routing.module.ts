import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AccessDeniedComponent } from './pages/access_denied/access_denied.component';
import { RoleGuard } from './guards/role.guard';
import { ActivateComponent } from './activate.component';

const routes: Routes = [
  { path: '', redirectTo: '', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, canActivate: [RoleGuard] },
  { path: 'access-denied', component: AccessDeniedComponent },
  { path: 'activate', component: ActivateComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
