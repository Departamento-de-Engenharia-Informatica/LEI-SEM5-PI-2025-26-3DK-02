import { Component, OnInit } from '@angular/core';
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

interface UserInfo { email: string; name: string; role: string; lastLogin: string; }
interface RoleFeature { name: string; description: string; route: string; }
interface RoleFeaturesResponse { role: string; features: RoleFeature[]; }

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
    private adminService: AdminService
  ) {
    this.translate.addLangs(['pt', 'en']);

    this.createUserForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      name: ['', Validators.required],
      foto: ['']
    });
  }

  ngOnInit() { // ✅ MÉTODO OnInit IMPLEMENTADO
    this.loadUserInfo();
    this.loadRoleFeatures();
  }

  loadUserInfo() {
    this.http.get<UserInfo>('/api/controlpanel/user-info').subscribe({
      next: data => {
        this.userInfo = data;
        this.currentRole = data.role;
      },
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

  togglePort3D() {
    this.showPort3D = !this.showPort3D;
  }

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
    return field ? field.invalid && field.touched : false;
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
