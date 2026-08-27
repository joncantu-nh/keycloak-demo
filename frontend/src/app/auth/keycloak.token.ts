import { InjectionToken } from '@angular/core';
import Keycloak from 'keycloak-js';

export const KEYCLOAK = new InjectionToken<Keycloak>('KEYCLOAK');

export function createKeycloak(): Keycloak {
  return new Keycloak({
    url: 'http://localhost:8080',
    realm: 'finance-demo',
    clientId: 'finance-angular'
  });
}
