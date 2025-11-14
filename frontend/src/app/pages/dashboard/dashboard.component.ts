import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';

interface MenuItem {
  label: string;
  route: string;
  roles: string[];
}

@Component({
  standalone: true,
  imports: [CommonModule,RouterOutlet,RouterModule],
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  role: string | null = null;

  menuItems: MenuItem[] = [
    // Port Authority Officer
    { label: 'Vessels', route: '/dashboard/vessels', roles: ['Port Officer'] },
    { label: 'Vessel Types', route: '/dashboard/vessel-types', roles: ['Port Officer'] },
    { label: 'Docks', route: '/dashboard/docks', roles: ['Port Officer'] },
    { label: 'Storage Areas', route: '/dashboard/storage-areas', roles: ['Port Officer'] },
    { label: 'Shipping Agents', route: '/dashboard/shipping-agents', roles: ['Port Officer'] },
    { label: 'Representatives', route: '/dashboard/representatives', roles: ['Port Officer'] },
    { label: 'Review Pending VVN', route: '/dashboard/vvn-review', roles: ['Port Officer'] },

    // Logistics Operator
    { label: 'Staff', route: '/dashboard/staff', roles: ['LogisticsOperator'] },
    { label: 'Physical Resources', route: '/dashboard/physical-resources', roles: ['LogisticsOperator'] },
    { label: 'Qualifications', route: '/dashboard/qualifications', roles: ['LogisticsOperator'] },

    // Shipping Agent Representative
    { label: 'My VVN Requests', route: '/dashboard/my-vvns', roles: ['ShippingRepresentative'] },
    { label: 'My Proposals', route: '/dashboard/my-proposals', roles: ['ShippingRepresentative'] }
  ];

  visibleMenu: MenuItem[] = [];

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    this.role = this.auth.getRole();
    this.visibleMenu = this.menuItems.filter(i => i.roles.includes(this.role || ''));
  }
}
