import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot
} from '@angular/router';

import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = async (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // User is not logged in yet:
  // send them to Keycloak and tell Keycloak where to return afterward.
  if (!authService.authenticated()) {
    await authService.login(state.url);
    return false;
  }

  const requiredRole = route.data['role'] as string | undefined;

  // Route only requires authentication, not a specific role.
  if (!requiredRole) {
    return true;
  }

  // Authenticated and has required role.
  if (authService.hasRole(requiredRole)) {
    return true;
  }

  // Authenticated, but not authorized for this route.
  return router.createUrlTree(['/forbidden']);
};
