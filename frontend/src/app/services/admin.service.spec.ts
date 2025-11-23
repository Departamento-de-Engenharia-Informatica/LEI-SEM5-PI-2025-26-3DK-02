import { TestBed } from '@angular/core/testing';
import { AdminService, UserDTO } from './admin.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import 'zone.js';

describe('AdminService', () => {
  let service: AdminService;
  let httpMock: HttpTestingController;

  const baseUrl = `${environment.apiUrl}/api/user`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AdminService]
    });

    service = TestBed.inject(AdminService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should GET users', () => {
    const mockUsers: UserDTO[] = [
      { email: 'a@test.com', name: 'A', foto: '', role: 'Admin', status: 'Active' }
    ];

    service.getUsers().subscribe(users => {
      expect(users.length).toBe(1);
      expect(users[0].email).toBe('a@test.com');
    });

    const req = httpMock.expectOne(`${baseUrl}/users`);
    expect(req.request.method).toBe('GET');

    req.flush(mockUsers);
  });

  it('should POST create user', () => {
    const payload = { email: 'b@test.com', name: 'B' };

    service.createUser(payload).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/create`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.email).toBe('b@test.com');

    req.flush({});
  });

  it('should PUT activate user', () => {
    const email = 'user@example.com';
    const encoded = encodeURIComponent(email);

    service.activateUser(email).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/users/${encoded}/activate-by-email`);
    expect(req.request.method).toBe('PUT');

    req.flush({});
  });

  it('should PUT deactivate user', () => {
    const email = 'user@example.com';

    service.deactivateUser(email).subscribe();

    const req = httpMock.expectOne(
      `${baseUrl}/deactivate?email=${encodeURIComponent(email)}`
    );
    expect(req.request.method).toBe('PUT');

    req.flush({});
  });

  it('should PUT change role', () => {
    const email = 'user@example.com';
    const encoded = encodeURIComponent(email);

    service.changeRole(email, 'Admin').subscribe();

    const req = httpMock.expectOne(
      `${baseUrl}/users/${encoded}/role`
    );
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.role).toBe('Admin');

    req.flush({});
  });
});
