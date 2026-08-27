import { Inject, Injectable, signal } from "@angular/core";
import Keycloak, { KeycloakProfile } from "keycloak-js";
import { KEYCLOAK } from "../auth/keycloak.token";

@Injectable({ providedIn: "root" })
export class AuthService {
  readonly initialized = signal(false);
  readonly authenticated = signal(false);
  readonly profile = signal<KeycloakProfile | null>(null);

  constructor(@Inject(KEYCLOAK) private readonly keycloak: Keycloak) {}

  async init(): Promise<void> {
    const authenticated = await this.keycloak.init({
      onLoad: "check-sso",
      pkceMethod: "S256",
      checkLoginIframe: false,
    });

    this.authenticated.set(authenticated);

    if (authenticated) {
      const token = this.keycloak.tokenParsed;

      this.profile.set({
        username: token?.["preferred_username"],
        firstName: token?.["given_name"],
        lastName: token?.["family_name"],
        email: token?.["email"],
      });
    } else {
      this.profile.set(null);
    }

    this.initialized.set(true);
  }

  login(returnUrl?: string): Promise<void> {
    const redirectUri = returnUrl
      ? `${window.location.origin}${returnUrl}`
      : window.location.origin;

    return this.keycloak.login({ redirectUri });
  }

  logout(): Promise<void> {
    return this.keycloak.logout({ redirectUri: window.location.origin });
  }

  hasRole(role: string): boolean {
    return this.keycloak.hasRealmRole(role);
  }

  roles(): string[] {
    return this.keycloak.realmAccess?.roles ?? [];
  }

  token(): string | undefined {
    return this.keycloak.token;
  }

  tokenPayload(): object | undefined {
    return this.keycloak.tokenParsed;
  }

  async freshToken(minValiditySeconds = 30): Promise<string | undefined> {
    if (!this.authenticated()) {
      return undefined;
    }

    await this.keycloak.updateToken(minValiditySeconds);
    return this.keycloak.token;
  }
}
