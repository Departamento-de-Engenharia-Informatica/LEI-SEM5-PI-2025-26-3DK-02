import { TestBed } from '@angular/core/testing';
import { AuthService } from '../auth.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import 'zone.js';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    // Mock localStorage
    const store: any = {};
    spyOn(window.localStorage, 'getItem').and.callFake(key => store[key] || null);
    spyOn(window.localStorage, 'setItem').and.callFake((key, value) => (store[key] = value));
    spyOn(window.localStorage, 'removeItem').and.callFake(key => delete store[key]);
    spyOn(window.localStorage, 'clear').and.callFake(() => Object.keys(store).forEach(k => delete store[k]));

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        AuthService
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // --------------------
  it('should create service', () => {
    expect(service).toBeTruthy();
  });

  // --------------------
  it('should login with Google and store tokens/user info', async () => {
    const mockResponse = {
      access_token: 'abc',
      refresh_token: 'def',
      idToken: 'ghi',
      email: 'test@mail.com',
      name: 'Tester',
      foto: 'pic.jpg',
      role: 'Admin',
      status: 'Active'
    };

    const promise = service.loginWithGoogle('code123');

    const req = httpMock.expectOne('http://localhost:5001/auth/google');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    const result = await promise;

    expect(result.access_token).toBe('abc');
    expect(service.token).toBe('abc');
    expect(service.refreshToken).toBe('def');
    expect(service.email).toBe('test@mail.com');
    expect(service.userName).toBe('Tester');
    expect(service.foto).toBe('pic.jpg');
    expect(service.role).toBe('Admin');
    expect(service.status).toBe('Active');
    expect(service.isLoggedIn).toBeTrue();
  });



  // --------------------
  it('should refresh access token', async () => {
    service.setToken('oldToken', 'refreshToken', 'User', 'email@test.com', 'foto.png', 'Admin', 'Active');

    const promise = service.refreshAccessToken();

    const req = httpMock.expectOne('http://localhost:5001/auth/google/refresh');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.refreshToken).toBe('refreshToken');

    req.flush({ access_token: 'newToken', refresh_token: 'newRefresh' });

    await promise;

    expect(service.token).toBe('newToken');
    expect(service.refreshToken).toBe('newRefresh');
  });

  // --------------------
  it('should detect login status', () => {
    expect(service.isLoggedIn).toBeFalse();

    service.setToken('t', 'r', 'u', 'User', 'email@test.com', 'Admin', 'Active');

    expect(service.isLoggedIn).toBeTrue();
  });

  // --------------------
  it('should call request and refresh token on 401', async () => {
    service.setToken('old', 'refresh', 'User', 'email@test.com', 'foto.png', 'Admin', 'Active');

    let called = false;
    const fakeRequest = jasmine.createSpy('request').and.callFake(() => {
      if (!called) {
        called = true;
        const error: any = { status: 401 };
        return Promise.reject(error);
      }
      return Promise.resolve('success');
    });

    spyOn(service, 'refreshAccessToken').and.callFake(() => Promise.resolve());

    const result = await service.callWithRefresh(fakeRequest);
    expect(result).toBe('success');
    expect(fakeRequest).toHaveBeenCalledTimes(2);
    expect(service.refreshAccessToken).toHaveBeenCalled();
  });



  // --------------------
  it('should handle activation flow and remove token', () => {
    const spyPost = spyOn(service['http'], 'post').and.returnValue({
      subscribe: (obj: any) => obj.next({})
    } as any);

    sessionStorage.setItem('activation_token', 'token123');

    service.handleActivationFlow({ idToken: 'abc' });

    expect(spyPost).toHaveBeenCalledWith(
      'http://localhost:5001/auth/google/activation/complete',
      { token: 'token123', idToken: 'abc' }
    );
    expect(sessionStorage.getItem('activation_token')).toBeNull();
  });
});
