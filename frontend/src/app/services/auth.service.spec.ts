import { TestBed } from '@angular/core/testing';
import { KEYCLOAK } from '../auth/keycloak.token';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let keycloak: jasmine.SpyObj<any>;

  beforeEach(() => {
    keycloak = jasmine.createSpyObj('Keycloak', ['init', 'loadUserProfile', 'login', 'logout', 'hasRealmRole', 'updateToken']);
    keycloak.realmAccess = { roles: ['user', 'analyst'] };
    keycloak.token = 'jwt-token';
    keycloak.tokenParsed = { preferred_username: 'jon' };
    TestBed.configureTestingModule({ providers: [AuthService, { provide: KEYCLOAK, useValue: keycloak }] });
    service = TestBed.inject(AuthService);
  });

  it('loads the user profile when Keycloak reports an authenticated session', async () => {
    keycloak.init.and.resolveTo(true);
    keycloak.loadUserProfile.and.resolveTo({ username: 'jon', firstName: 'Jonathan' });
    await service.init();
    expect(service.authenticated()).toBeTrue();
    expect(service.profile()?.username).toBe('jon');
  });

  it('does not load a profile for an anonymous session', async () => {
    keycloak.init.and.resolveTo(false);
    await service.init();
    expect(service.authenticated()).toBeFalse();
    expect(keycloak.loadUserProfile).not.toHaveBeenCalled();
  });

  it('delegates realm-role checks to Keycloak', () => {
    keycloak.hasRealmRole.and.returnValue(true);
    expect(service.hasRole('analyst')).toBeTrue();
    expect(keycloak.hasRealmRole).toHaveBeenCalledWith('analyst');
  });

  it('refreshes before returning a token', async () => {
    service.authenticated.set(true);
    keycloak.updateToken.and.resolveTo(true);
    expect(await service.freshToken()).toBe('jwt-token');
    expect(keycloak.updateToken).toHaveBeenCalledWith(30);
  });
});
