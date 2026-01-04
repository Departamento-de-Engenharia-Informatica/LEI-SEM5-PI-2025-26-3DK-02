import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { RouterModule, Router } from '@angular/router';
import { ScheduleViewerComponent } from '../../schedule-viewer/schedule-viewer';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AdminFunctionsComponent } from '../../admin-functions/admin-functions.component';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { catchError, timeout } from 'rxjs/operators';
import { of } from 'rxjs';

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
  icon?: string;
}

@Component({
  selector: 'app-controlpanel',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ScheduleViewerComponent,
    TranslateModule,
    AdminFunctionsComponent,
    ReactiveFormsModule
  ],
  templateUrl: './controlpanel.html',
  styleUrls: ['./controlpanel.component.scss']
})
export class ControlPanelComponent implements OnInit {
  userInfo: UserInfo | null = null;
  roleFeatures: RoleFeature[] = [];
  currentRole = '';
  showPort3D = false;
  showSchedule = false;

  createUserForm: FormGroup;
  creatingUser = false;
  createUserError = '';
  createUserSuccess = '';

  // Flags para controlar o loading
  isLoadingUserInfo = false;
  isLoadingRoleFeatures = false;
  hasLoadError = false;

  private readonly LOAD_TIMEOUT = 10000; // 10 segundos

  // Menus organizados por role - apenas os que realmente existem
  private readonly roleMenus = {
    'Admin': [
      { name: 'Gestão de Utilizadores', description: 'Criar, ativar e gerir utilizadores', route: '/users', icon: '👥' },
      { name: 'Gestão de Docks', description: 'Gerir docks do porto', route: '/docks', icon: '⚓' },
      { name: 'Embarcações', description: 'Gerir embarcações e tipos', route: '/vessels', icon: '🚢' },
      { name: 'Áreas de Armazenamento', description: 'Gerir áreas de armazenamento', route: '/storage-areas', icon: '📦' },
      { name: 'Agentes de Shipping', description: 'Gerir organizações e representantes', route: '/shipping-agents', icon: '🏢' },
      { name: 'Recursos Físicos', description: 'Gerir recursos físicos', route: '/physical-resources', icon: '🏗️' },
      { name: 'Notificações de Visitas', description: 'Rever e aprovar notificações', route: '/vessel-visit-notifications-pa', icon: '📋' },
      { name: 'Porto 3D', description: 'Visualização 3D do porto', route: '/port-3d', icon: '🌐' },
      { name: 'Resumo de Recursos', description: 'Resumo de utilização de recursos', route: '/resource-summary', icon: '📊' },
      { name: 'Execução de Visitas (VVE)', description: 'Registar chegada real de navios', route: '/vve', icon: '🚦' },
      { name: 'Incidentes Operacionais', description: 'Gerir incidentes associados a VVE', route: '/incidents', icon: '⚠️' },
      { name: 'Tipos de Incidentes', description: 'Gerir tipos de incidentes', route: '/incident-types', icon: '❗' },
      {name: 'Categorias de Tarefas', description: 'Gerir categorias de tarefas complementares', route: '/complementary-task-categories', icon: '📋'},
      { name: 'Tarefas Complementares', description: 'Registar e gerir tarefas complementares', route: '/complementary-tasks', icon: '🛠️' },
      { name: 'Operation Plans', description: 'Manage operation plans', route: '/operation-plans', icon: '🗺️' },
      {name: 'Vessel Vissit Notification', description: 'Manage vessel visit notifications', route: '/my-notifications', icon: '📝'},
      { name: 'Rebalanceamento', description: 'Rebalancear navios entre docas', route: '/balanced-distribution', icon: '⚖️' }
    ],
    'PortOfficer': [
      { name: 'Embarcações', description: 'Criar, atualizar e listar embarcações', route: '/vessels', icon: '🚢' },
      { name: 'Tipos de Embarcação', description: 'Gerir tipos de embarcação', route: '/vessel-types', icon: '⛴️' },
      { name: 'Gestão de Docks', description: 'Criar, atualizar e listar docks', route: '/docks', icon: '⚓' },
      { name: 'Áreas de Armazenamento', description: 'Gerir áreas de armazenamento', route: '/storage-areas', icon: '📦' },
      { name: 'Agentes de Shipping', description: 'Gerir organizações e representantes', route: '/shipping-agents', icon: '🏢' },
      { name: 'Notificações de Visitas', description: 'Rever, aprovar e rejeitar notificações', route: '/vessel-visit-notifications-pa', icon: '📋' },
      { name: 'Porto 3D', description: 'Visualização 3D do porto', route: '/port-3d', icon: '🌐' },
      { name: 'Resumo de Recursos', description: 'Resumo de utilização de recursos', route: '/resource-summary', icon: '📊' },
      { name: 'Incidentes Operacionais', description: 'Gerir e desassociar incidentes de VVEs', route: '/incidents', icon: '⚠️' },
      { name: 'Tipos de Incidentes', description: 'Gerir tipos de incidentes', route: '/incident-types', icon: '❗' },
      { name: 'Rebalanceamento', description: 'Rebalancear navios entre docas', route: '/balanced-distribution', icon: '⚖️' },
      {name: 'Categorias de Tarefas', description: 'Consultar e gerir catálogo de tarefas', route: '/complementary-task-categories', icon: '📋'}
    ],
    'ShippingRepresentative': [
      { name: 'Minhas Notificações', description: 'Criar e gerir as minhas notificações', route: '/my-notifications', icon: '📝' },
      { name: 'Notificações da Organização', description: 'Ver notificações de outros representantes', route: '/organization-notifications', icon: '🏢' }
    ],
    'LogisticsOperator': [
      { name: 'Membros da Equipa', description: 'Criar, atualizar e gerir staff', route: '/staff-members', icon: '👷' },
      { name: 'Recursos Físicos', description: 'Gerir recursos físicos e equipamentos', route: '/physical-resources', icon: '🏗️' },
      { name: 'Qualificações', description: 'Gerir qualificações do pessoal', route: '/qualifications', icon: '🎓' },
      { name: 'Agendamento', description: 'Gerar e comparar horários', route: '/scheduling', icon: '📅' },
      { name: 'Operações 3D', description: 'Visualização 3D de operações', route: '/operations-3d', icon: '🌐' },
      { name: 'Resumo de Recursos', description: 'Resumo de utilização de recursos', route: '/resource-summary', icon: '📊' },
      { name: 'Execução de Visitas (VVE)', description: 'Registar chegada real de navios', route: '/vve', icon: '🚦' },
      { name: 'Categorias de Tarefas', description: 'Gerir categorias de tarefas complementares', route: '/complementary-task-categories', icon: '📋'},
      { name: 'Tarefas Complementares', description: 'Registar e gerir tarefas complementares', route: '/complementary-tasks', icon: '🛠️' }
    ]
  };

  fixedFeatures: RoleFeature[] = [];

  constructor(
    private http: HttpClient,
    public authService: AuthService,
    private translate: TranslateService,
    private fb: FormBuilder,
    private adminService: AdminService,
    private cdr: ChangeDetectorRef,
    private router: Router
   ) {
    this.translate.addLangs(['pt', 'en']);

    this.createUserForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      name: ['', Validators.required],
      foto: ['']
    });
  }

  ngOnInit() {
    this.loadUserInfo();
    this.loadRoleBasedFeatures();
  }

  loadUserInfo() {
    this.isLoadingUserInfo = true;
    this.hasLoadError = false;

    console.log('Iniciando carregamento do user info...');

    this.http.get<UserInfo>('/api/controlpanel/user-info')
      .pipe(
        timeout(this.LOAD_TIMEOUT),
        catchError(error => {
          console.error('Erro no carregamento do user info:', error);
          return this.getFallbackUserInfo();
        })
      )
      .subscribe({
        next: (data) => {
          console.log('User info carregado com sucesso:', data);
          this.userInfo = data;
          this.currentRole = data.role;
          this.isLoadingUserInfo = false;
          this.cdr.detectChanges(); // Força detecção de mudanças
        },
        error: (err) => {
          console.error('Erro final no carregamento do user info:', err);
          this.handleUserInfoError();
        }
      });
  }

  loadRoleBasedFeatures() {
    // Carrega features baseadas no role atual
    try {
      // Se AuthService expõe role$ (observable), usa-o; senão usa getters ou localStorage
      const maybeRole$ = (this.authService as any).role$;
      if (maybeRole$ && typeof maybeRole$.subscribe === 'function') {
        maybeRole$.subscribe((role: string | null) => {
          this.applyRoleFeatures(role || localStorage.getItem('role') || 'Unknown');
        });
      } else {
        const role = (this.authService as any).role ?? this.authService.getRole?.() ?? localStorage.getItem('role') ?? 'Unknown';
        this.applyRoleFeatures(role);
      }
    } catch (e) {
      // fallback robusto
      const role = localStorage.getItem('role') || 'Unknown';
      this.applyRoleFeatures(role);
    }
  }

  private applyRoleFeatures(rawRole: string) {
    const aliasMap: Record<string, string> = {
      'PortAuthorityOfficer': 'PortOfficer',
      'PortOfficer': 'PortOfficer',
      'ShippingAgentRepresentative': 'ShippingRepresentative',
      'ShippingRepresentative': 'ShippingRepresentative'
    };
    const normalized = aliasMap[rawRole] || rawRole;

    this.currentRole = rawRole;
    const menus = this.roleMenus[normalized as keyof typeof this.roleMenus] || [];
    this.roleFeatures = menus;

    console.log(`Features carregadas para role (raw) ${rawRole}, (normalized) ${normalized}:`, menus);
  }

  // Método auxiliar para verificar se é admin
  get isAdmin(): boolean {
    return this.currentRole === 'Admin';
  }

  // Método para verificar se os dados principais foram carregados
  get isUserDataLoaded(): boolean {
    return !!this.userInfo && !!this.currentRole;
  }

  // Método para recarregar os dados
  reloadData() {
    console.log('Recarregando dados...');
    this.loadUserInfo();
    this.loadRoleBasedFeatures();
  }

  private getFallbackUserInfo() {
    console.log('Usando fallback para user info');
    const fallbackUser: UserInfo = {
      email: localStorage.getItem('email') || 'usuario@exemplo.com',
      name: localStorage.getItem('name') || 'Utilizador',
      role: localStorage.getItem('role') || 'PortOfficer',
      lastLogin: new Date().toLocaleString('pt-PT')
    };
    return of(fallbackUser);
  }

  private handleUserInfoError() {
    this.hasLoadError = true;
    this.isLoadingUserInfo = false;

    // Tenta usar dados do localStorage como fallback
    this.userInfo = {
      email: localStorage.getItem('email') || 'usuario@exemplo.com',
      name: localStorage.getItem('name') || 'Utilizador',
      role: localStorage.getItem('role') || 'PortOfficer',
      lastLogin: new Date().toLocaleString('pt-PT')
    };
    this.currentRole = this.userInfo.role;

    this.cdr.detectChanges();
  }

  togglePort3D() {
    this.showPort3D = !this.showPort3D;
  }

  useLanguage(lang: string) {
    this.translate.use(lang);
    localStorage.setItem('lang', lang);
  }

  getRoleDisplayName(role?: string): string {
    if (!role) return 'Carregando...';

    const keyLiteral = `ROLES.${role}`;
    const keyUpper = `ROLES.${role.toUpperCase()}`;

    let translated = this.translate.instant(keyLiteral);
    if (translated && translated !== keyLiteral) return translated;

    translated = this.translate.instant(keyUpper);
    if (translated && translated !== keyUpper) return translated;

    const roleMap: { [k: string]: string } = {
      'Admin': 'Administrador',
      'PortOfficer': 'Oficial de Porto',
      'ShippingRepresentative': 'Representante de Shipping',
      'LogisticsOperator': 'Operador de Logística',
      'Unknown': 'Desconhecido'
    };

    return roleMap[role] || role;
  }

  onCreateUser() {
    if (this.createUserForm.valid) {
      this.creatingUser = true;
      this.createUserError = '';
      this.createUserSuccess = '';

      const userData = {
        email: this.createUserForm.get('email')?.value,
        name: this.createUserForm.get('name')?.value,
        foto: this.createUserForm.get('foto')?.value || undefined
      };

      this.adminService.createUser(userData).subscribe({
        next: () => {
          this.creatingUser = false;
          this.createUserForm.reset();
          this.createUserSuccess = 'Utilizador criado com sucesso! Email de ativação enviado.';

          setTimeout(() => {
            this.createUserSuccess = '';
          }, 5000);
        },
        error: (error) => {
          this.creatingUser = false;
          this.createUserError = error.error?.message || 'Erro ao criar utilizador';
        }
      });
    }
  }

  // Retorna a URL da foto a usar no template.
  // Se for uma URL externa (http/https), usa o Image Proxy do backend para evitar hotlinking bloqueado.
  getPhotoUrl(): string {
    // Prioridade: authService foto -> userInfo.foto -> default
    const foto = this.authService.getFoto() || (this.userInfo as any)?.foto || '';
    if (!foto) return 'assets/default-avatar.png';

    try {
      const lower = foto.toLowerCase();
      const isExternal = lower.startsWith('http://') || lower.startsWith('https://');
      if (isExternal) {
        // encode and use backend proxy which we added at /api/imageproxy
        return `/api/imageproxy?url=${encodeURIComponent(foto)}`;
      }
    } catch {
      // ignore and fallback to raw foto
    }

    return foto;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.createUserForm.get(fieldName);
    return field ? field.invalid && (field.touched || field.dirty) : false;
  }

  getFieldError(fieldName: string): string {
    const field = this.createUserForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.errors['required']) {
      return 'Este campo é obrigatório';
    }

    if (field.errors['email']) {
      return 'Email inválido';
    }

    return '';
  }

  goToFeature(event: Event, feature: RoleFeature) {
    try {
      event.preventDefault();
      event.stopPropagation();
    } catch {}

    console.debug('[ControlPanel] goToFeature', feature);

    if (!feature || !feature.route) {
      console.warn('[ControlPanel] feature has no route', feature);
      return;
    }

    // Navigate using router to keep SPA behavior and allow guards/interceptors to run normally
    try {
      this.router.navigateByUrl(feature.route).then(ok => {
        console.debug('[ControlPanel] navigateByUrl result', ok, feature.route);
      }).catch(err => {
        console.error('[ControlPanel] navigation error', err);
      });
    } catch (e) {
      console.error('[ControlPanel] navigate exception', e);
    }
  }
}
