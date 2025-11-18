import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { RouterModule } from '@angular/router';
import { Port3DComponent } from '../../port3d/port3d.component';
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
}

interface RoleFeaturesResponse {
  role: string;
  features: RoleFeature[];
}

@Component({
  selector: 'app-controlpanel',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    Port3DComponent,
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

  fixedFeatures = [
    {
      name: 'Gestão de Docks',
      description: 'Gerir docks e suas configurações',
      route: '/docks'
    },
    {
      name: 'Gestão de Embarcações',
      description: 'Gerir embarcações e tipos',
      route: '/vessels'
    },
    {
      name: 'Áreas de Armazenamento',
      description: 'Gerir áreas de armazenamento',
      route: '/storage-areas'
    },
    {
      name: 'Recursos Físicos',
      description: 'Gerir recursos físicos',
      route: '/physical-resources'
    }
  ];

  constructor(
    private http: HttpClient,
    public authService: AuthService,
    private translate: TranslateService,
    private fb: FormBuilder,
    private adminService: AdminService,
    private cdr: ChangeDetectorRef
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
    this.loadRoleFeatures();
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
          this.handleUserInfoError(err);
        }
      });
  }

  loadRoleFeatures() {
    this.isLoadingRoleFeatures = true;

    console.log('Iniciando carregamento das role features...');

    this.http.get<RoleFeaturesResponse>('/api/controlpanel/role-features')
      .pipe(
        timeout(this.LOAD_TIMEOUT),
        catchError(error => {
          console.error('Erro no carregamento das features:', error);
          return of(this.getFallbackFeatures());
        })
      )
      .subscribe({
        next: (data) => {
          console.log('Role features carregadas com sucesso:', data);
          this.roleFeatures = data.features;
          this.isLoadingRoleFeatures = false;
          this.cdr.detectChanges(); // Força detecção de mudanças
        },
        error: (err) => {
          console.error('Erro final no carregamento das features:', err);
          this.roleFeatures = this.getFallbackFeatures().features;
          this.isLoadingRoleFeatures = false;
          this.cdr.detectChanges();
        }
      });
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

  private handleUserInfoError(err: any) {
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

  private getFallbackFeatures(): RoleFeaturesResponse {
    console.log('Usando fallback para features');
    const fallbackFeatures: RoleFeature[] = [
      {
        name: 'Gestão de Contentores',
        description: 'Gerir contentores e suas operações',
        route: '/containers'
      },
      {
        name: 'Relatórios',
        description: 'Visualizar relatórios e estatísticas',
        route: '/reports'
      }
    ];

    return {
      role: this.currentRole || 'PortOfficer',
      features: fallbackFeatures
    };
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
    this.loadRoleFeatures();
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
        next: (response: any) => {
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

  isFieldInvalid(fieldName: string): boolean {
    const field = this.createUserForm.get(fieldName);
    return field ? field.invalid && (field.touched || field.dirty) : false;
  }

  getFieldError(fieldName: string): string {
    const field = this.createUserForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) {
        return 'Este campo é obrigatório';
      }
      if (field.errors['email']) {
        return 'Email inválido';
      }
    }
    return '';
  }
}
