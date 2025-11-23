import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ControlPanelComponent } from '../pages/control-panel/controlpanel.component';

import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { AdminService } from './admin.service';
import { TranslateService } from '@ngx-translate/core';
import { FormBuilder } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { of, throwError } from 'rxjs';

describe('ControlPanelComponent', () => {
  let component: ControlPanelComponent;
  let fixture: ComponentFixture<ControlPanelComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let adminServiceSpy: jasmine.SpyObj<AdminService>;
  let translateServiceSpy: jasmine.SpyObj<TranslateService>;
  let cdrSpy: jasmine.SpyObj<ChangeDetectorRef>;

  beforeEach(async () => {
    // Spies
    const authSpy = jasmine.createSpyObj('AuthService', [], { role$: of('Admin') });
    const adminSpy = jasmine.createSpyObj('AdminService', ['createUser']);
    const translateSpy = jasmine.createSpyObj('TranslateService', ['use', 'instant', 'addLangs']);
    const cdr = jasmine.createSpyObj('ChangeDetectorRef', ['detectChanges']);

    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        ControlPanelComponent // ✅ Import standalone component aqui
      ],
      providers: [
        { provide: AuthService, useValue: authSpy },
        { provide: AdminService, useValue: adminSpy },
        { provide: TranslateService, useValue: translateSpy },
        { provide: ChangeDetectorRef, useValue: cdr },
        FormBuilder
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ControlPanelComponent);
    component = fixture.componentInstance;

    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    adminServiceSpy = TestBed.inject(AdminService) as jasmine.SpyObj<AdminService>;
    translateServiceSpy = TestBed.inject(TranslateService) as jasmine.SpyObj<TranslateService>;
    cdrSpy = TestBed.inject(ChangeDetectorRef) as jasmine.SpyObj<ChangeDetectorRef>;
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should load role-based features on init', () => {
    component.loadRoleBasedFeatures();
    expect(component.currentRole).toBe('Admin');
    expect(component.roleFeatures.length).toBeGreaterThan(0);
  });





  it('should toggle Port3D view', () => {
    expect(component.showPort3D).toBeFalse();
    component.togglePort3D();
    expect(component.showPort3D).toBeTrue();
    component.togglePort3D();
    expect(component.showPort3D).toBeFalse();
  });

  it('should set language via translate service', () => {
    spyOn(localStorage, 'setItem');
    component.useLanguage('pt');
    expect(translateServiceSpy.use).toHaveBeenCalledWith('pt');
    expect(localStorage.setItem).toHaveBeenCalledWith('lang', 'pt');
  });

  it('should return correct role display name', () => {
    translateServiceSpy.instant.and.callFake((key: string) => key);
    expect(component.getRoleDisplayName('Admin')).toBe('Administrador');
    expect(component.getRoleDisplayName('PortOfficer')).toBe('Oficial de Porto');
    expect(component.getRoleDisplayName('UnknownRole')).toBe('UnknownRole');
    expect(component.getRoleDisplayName()).toBe('Carregando...');
  });

  it('should create user successfully', () => {
    component.createUserForm.setValue({ email: 'a@b.com', name: 'A', foto: '' });
    adminServiceSpy.createUser.and.returnValue(of({}));

    component.onCreateUser();

    expect(component.creatingUser).toBeFalse();
    expect(component.createUserSuccess).toContain('Utilizador criado com sucesso');
  });

  it('should handle create user error', () => {
    component.createUserForm.setValue({ email: 'a@b.com', name: 'A', foto: '' });
    adminServiceSpy.createUser.and.returnValue(throwError(() => ({ error: { message: 'fail' } })));

    component.onCreateUser();

    expect(component.creatingUser).toBeFalse();
    expect(component.createUserError).toBe('fail');
  });
});
