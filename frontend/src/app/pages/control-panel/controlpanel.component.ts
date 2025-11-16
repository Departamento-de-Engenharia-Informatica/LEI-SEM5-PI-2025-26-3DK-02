import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { RouterModule } from '@angular/router';
import {Port3DComponent} from '../../port3d/port3d.component';
import { ScheduleViewerComponent } from '../../schedule-viewer/schedule-viewer';

interface UserInfo {
  email: string;
  name: string;
  role: string;
  lastLogin: string;
}

interface RoleFeature {
  name: string;
  description: string;
  route: string;
}

interface RoleFeaturesResponse {
  role: string;
  features: RoleFeature[];
}

@Component({
  selector: 'app-controlpanel',
  standalone: true,
  imports: [CommonModule, RouterModule, Port3DComponent, ScheduleViewerComponent],
  templateUrl: './controlpanel.html',
  styleUrls: ['./controlpanel.component.scss']
})
export class ControlPanelComponent implements OnInit {
  userInfo: UserInfo | null = null;
  roleFeatures: RoleFeature[] = [];
  currentRole: string = '';
  showPort3D: boolean = false;
  showSchedule = false;
  constructor(
    private http: HttpClient,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadUserInfo();
    this.loadRoleFeatures();
  }

  loadUserInfo() {
    this.http.get<UserInfo>('/api/controlpanel/user-info').subscribe({
      next: (data) => {
        this.userInfo = data;
        this.currentRole = data.role;
      },
      error: (err) => {
        console.error('Error loading user info:', err);
        // Fallback to local storage
        this.userInfo = {
          email: localStorage.getItem('email') || 'N/A',
          name: localStorage.getItem('name') || 'N/A',
          role: localStorage.getItem('role') || 'Unknown',
          lastLogin: new Date().toLocaleString()
        };
        this.currentRole = this.userInfo.role;
      }
    });
  }

  loadRoleFeatures() {
    this.http.get<RoleFeaturesResponse>('/api/controlpanel/role-features').subscribe({
      next: (data) => {
        this.roleFeatures = data.features;
      },
      error: (err) => {
        console.error('Error loading role features:', err);
      }
    });
  }

  togglePort3D() {
    this.showPort3D = !this.showPort3D;
  }

  getRoleDisplayName(role: string): string {
    const roleMap: { [key: string]: string } = {
      'Admin': 'Administrador',
      'PortAuthorityOfficer': 'Oficial da Autoridade Portuária',
      'ShippingAgentRepresentative': 'Representante de Agente de Navegação',
      'Unknown': 'Desconhecido'
    };
    return roleMap[role] || role;
  }
}


