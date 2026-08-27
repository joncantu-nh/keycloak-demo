import { ApplicationConfig, provideAppInitializer, inject } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { AuthService } from './services/auth.service';
import { authInterceptor } from './services/auth.interceptor';
import { createKeycloak, KEYCLOAK } from './auth/keycloak.token';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: KEYCLOAK, useFactory: createKeycloak },
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAppInitializer(() => inject(AuthService).init())
  ]
};
