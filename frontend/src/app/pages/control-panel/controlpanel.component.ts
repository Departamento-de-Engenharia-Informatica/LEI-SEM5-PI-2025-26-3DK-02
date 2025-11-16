import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { RouterModule } from '@angular/router';
import { Port3DComponent } from '../../port3d/port3d.component';
import { ScheduleViewerComponent } from '../../schedule-viewer/schedule-viewer';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

interface UserInfo { email: string; name: string; role: string; lastLogin: string; }
interface RoleFeature { name: string; description: string; route: string; }
interface RoleFeaturesResponse { role: string; features: RoleFeature[]; }

@Component({
  selector: 'app-controlpanel',
  standalone: true,
  imports: [CommonModule, RouterModule, Port3DComponent, ScheduleViewerComponent, TranslateModule],
  templateUrl: './controlpanel.html',
  styleUrls: ['./controlpanel.component.scss']
})
export class ControlPanelComponent implements OnInit {
  userInfo: UserInfo | null = null;
  roleFeatures: RoleFeature[] = [];
  currentRole = '';
  showPort3D = false;
  showSchedule = false;

  constructor(
    private http: HttpClient,
    public authService: AuthService,
    private translate: TranslateService
  ) {
    // NÃO forçar uma língua aqui — o AppComponent já inicializa a língua correta
    this.translate.addLangs(['pt', 'en']);
  }

  ngOnInit() {
    this.loadUserInfo();
    this.loadRoleFeatures();
  }

  loadUserInfo() {
    this.http.get<UserInfo>('/api/controlpanel/user-info').subscribe({
      next: data => { this.userInfo = data; this.currentRole = data.role; },
      error: err => {
        console.error('Error loading user info:', err);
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
      next: data => { this.roleFeatures = data.features; },
      error: err => { console.error('Error loading role features:', err); }
    });
  }

  togglePort3D() { this.showPort3D = !this.showPort3D; }

  useLanguage(lang: string) {
    this.translate.use(lang);
    localStorage.setItem('lang', lang);
  }

  getRoleDisplayName(role?: string): string {
    if (!role) return '';
    const keyLiteral = `ROLES.${role}`;
    const keyUpper = `ROLES.${role.toUpperCase()}`;
    let translated = this.translate.instant(keyLiteral);
    if (translated && translated !== keyLiteral) return translated;
    translated = this.translate.instant(keyUpper);
    if (translated && translated !== keyUpper) return translated;
    const roleMap: { [k: string]: string } = {
      'Admin': 'Administrador',
      'PortAuthorityOfficer': 'Oficial da Autoridade Portuária',
      'ShippingAgentRepresentative': 'Representante de Agente de Navegação',
      'Unknown': 'Desconhecido'
    };
    return roleMap[role] || role;
  }
}
