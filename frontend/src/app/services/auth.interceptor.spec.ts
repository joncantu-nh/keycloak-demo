import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { authInterceptor } from './auth.interceptor';
import { ApiService } from './api.service';

describe('authInterceptor', () => {
  let http: HttpTestingController;
  const auth = jasmine.createSpyObj<AuthService>('AuthService', ['freshToken']);

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [
      ApiService,
      { provide: AuthService, useValue: auth },
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting()
    ] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('adds a bearer token to API requests', fakeAsync(() => {
    auth.freshToken.and.resolveTo('abc123');
    TestBed.inject(ApiService).analyst().subscribe();
    tick();
    const req = http.expectOne('http://localhost:8081/api/analyst');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc123');
    req.flush({ message: 'ok' });
  }));
});
