import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  const router = jasmine.createSpyObj<Router>('Router', ['createUrlTree']);
  const auth = jasmine.createSpyObj<AuthService>('AuthService', ['authenticated', 'hasRole']);
  const forbidden = {} as UrlTree;

  beforeEach(() => {
    router.createUrlTree.and.returnValue(forbidden);
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: router }, { provide: AuthService, useValue: auth }] });
  });

  function run(role?: string) {
    const route = { data: role ? { role } : {} } as unknown as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => roleGuard(route, {} as RouterStateSnapshot));
  }

  it('redirects anonymous users to home', () => {
    auth.authenticated.and.returnValue(false);
    expect(run('analyst')).toBe(forbidden);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/']);
  });

  it('allows an authenticated user with the required role', () => {
    auth.authenticated.and.returnValue(true);
    auth.hasRole.and.returnValue(true);
    expect(run('analyst')).toBeTrue();
  });

  it('redirects a user who lacks the required role', () => {
    auth.authenticated.and.returnValue(true);
    auth.hasRole.and.returnValue(false);
    expect(run('admin')).toBe(forbidden);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/forbidden']);
  });
});
