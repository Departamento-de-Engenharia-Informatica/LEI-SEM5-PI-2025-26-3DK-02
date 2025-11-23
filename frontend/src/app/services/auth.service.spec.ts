import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import 'zone.js';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    // Mock localStorage
    const store: any = {};
    spyOn(window.localStorage, 'getItem').and.callFake(key => store[key] || null);
    spyOn(window.localStorage, 'setItem').and.callFake((k, v) => (store[k] = v));
    spyOn(window.localStorage, 'clear').and.callFake(() => {
      Object.keys(store).forEach(k => delete store[k]);
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // ----------------------------------------------------------------
  it('should login and store tokens + user info', () => {
    const mockResponse = {
      access_token: 'abc',
      refresh_token: 'def',
      idToken: 'ghi',
      email: 'test@mail.com',
      name: 'Tester',
      foto: 'pic.jpg',
      role: 'Admin'
    };

    service.loginWithGoogle('123').subscribe();

    const req = httpMock.expectOne('/auth/google');
    expect(req.request.method).toBe('POST');

    req.flush(mockResponse);

    expect(localStorage.setItem).toHaveBeenCalledWith('access_token', 'abc');
    expect(service.getRole()).toBe('Admin');
  });

  // ----------------------------------------------------------------
  it('should load user and update subjects', () => {
    const mockUser = {
      email: 'x@test.com',
      name: 'User X',
      foto: 'img.png',
      role: 'PortOfficer'
    };

    let emittedRole: string | null = null;
    service.role$.subscribe(role => (emittedRole = role));

    service.loadUser('fakeToken').subscribe();

    const req = httpMock.expectOne('/auth/google/user');
    expect(req.request.method).toBe('POST');

    req.flush(mockUser);

    expect(emittedRole as any).toBe('PortOfficer');
  });

  // ----------------------------------------------------------------
  it('should logout correctly', () => {
    service.logout();

    expect(localStorage.clear).toHaveBeenCalled();
  });

  // ----------------------------------------------------------------
  it('should detect login status', () => {
    expect(service.isLoggedIn()).toBe(false);

    (localStorage.setItem as any).call(null, 'access_token', '123');

    expect(service.isLoggedIn()).toBe(true);
  });
});
