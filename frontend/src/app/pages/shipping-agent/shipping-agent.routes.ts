import { Routes } from '@angular/router';
import { ShippingAgentListComponent } from './components/shipping-agent-list/shipping-agent-list.component';
import { ShippingAgentCreateComponent } from './components/shipping-agent-create/shipping-agent-create.component';

export const SHIPPING_AGENT_ROUTES: Routes = [
  {
    path: '',
    component: ShippingAgentListComponent
  },
  {
    path: 'create',
    component: ShippingAgentCreateComponent
  }
];
