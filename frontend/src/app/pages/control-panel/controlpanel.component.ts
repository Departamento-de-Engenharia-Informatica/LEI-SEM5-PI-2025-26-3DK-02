import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../services/auth.service';
import { Port3DComponent } from '../../port3d/port3d.component';
import { ScheduleViewerComponent } from '../../schedule-viewer/schedule-viewer';

interface UserInfo {
  email: string;
  name: string;
  role: string;
  lastLogin: string;
}

@Component({
  selector: 'app-controlpanel',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    Port3DComponent,
    ScheduleViewerComponent,
    TranslateModule
  ],
  templateUrl: './controlpanel.html',
  styleUrls: ['./controlpanel.component.scss']
})
export class ControlPanelComponent implements OnInit {

  userInfo: UserInfo | null = null;
  currentRole = '';
  showPort3D = false;
  showSchedule = false;

  roleFeatures: any[] = [];


  fixedFeatures = [
    { name: "Dashboard", description: "Visão geral administrativa.", route: "/dashboard" },
    { name: "Gestão de Utilizadores", description: "Criar e editar utilizadores.", route: "/users" },
    { name: "Relatórios", description: "Ver estatísticas e exportações.", route: "/reports" },
    { name: "Configurações", description: "Configurações gerais do sistema.", route: "/settings" },
    { name: "Gerir Docas", description: "Criar, editar e visualizar docas.", route: "/docks" },
    { name: "Storage Areas", description: "Gerir áreas de armazenamento.", route: "/storage-areas" },
    { name: "Aprovar VVN", description: "Analisar e aprovar visitas de navios.", route: "/vvn/review" },
    { name: "Operating Staff", description: "Gerir trabalhadores.", route: "/operating-staff" },
    { name: "Visualização 3D Porto", description: "Ver porto em 3D.", route: "/port-3d" },
    { name: "Physical Resources", description: "Gerir recursos e máquinas.", route: "/physical-resources" },
    { name: "Qualifications", description: "Gerir certificações.", route: "/qualifications" },
    { name: "Nova Notificação", description: "Criar nova VVN.", route: "/vvn/create" },
    { name: "As Minhas Notificações", description: "Consultar VVN submetidas.", route: "/vvn/my-requests" },
    { name: "Shipping Agents", description: "Gerir agentes.", route: "/shipping-agent" }
  ];

  constructor(
    private http: HttpClient,
    public authService: AuthService,
    private translate: TranslateService
  ) {
    this.translate.addLangs(['pt', 'en']);
  }

  ngOnInit() {
    this.loadUserInfo();
  }

  loadUserInfo() {
    this.http.get<UserInfo>('/api/controlpanel/user-info').subscribe({
      next: data => {
        this.userInfo = data;
        this.currentRole = data.role;
      },
      error: () => {
        console.warn("Fallback para localStorage.");
        this.userInfo = {
          email: localStorage.getItem('email') ?? 'N/A',
          name: localStorage.getItem('name') ?? 'N/A',
          role: localStorage.getItem('role') ?? 'Unknown',
          lastLogin: new Date().toLocaleString()
        };
        this.currentRole = this.userInfo.role;
      }
    });
  }

  togglePort3D() {
    this.showPort3D = !this.showPort3D;
  }

  useLanguage(lang: string) {
    this.translate.use(lang);
    localStorage.setItem('lang', lang);
  }

  getRoleDisplayName(role?: string): string {
    if (!role) return '';
    const map: any = {
      Admin: 'Administrador',
      PortAuthorityOfficer: 'Oficial da Autoridade Portuária',
      ShippingAgentRepresentative: 'Representante de Agente de Navegação',
      LogisticsOperator: 'Operador Logístico',
      Unknown: 'Desconhecido'
    };

    return map[role] ?? role;
  }
}
