# Keycloak Interview Cheatsheet

## 30-second definition
Keycloak is an open-source identity and access management server. Applications delegate authentication and identity lifecycle concerns to it using standards such as OpenID Connect/OAuth 2.0 or SAML. It can provide SSO, MFA, users, groups, roles, federation, identity brokering, and token issuance.

## The demo request flow
1. Angular detects that the user is not authenticated.
2. Browser is redirected to Keycloak.
3. Keycloak authenticates the user.
4. OIDC Authorization Code + PKCE returns control to the SPA.
5. `keycloak-js` obtains tokens.
6. Angular sends an access token as a Bearer token to Spring Boot.
7. Spring Resource Server validates the JWT against the configured issuer/JWK keys.
8. Spring maps Keycloak roles into authorities and enforces endpoint rules.

## Vocabulary
- **Realm:** isolated identity/security domain.
- **Client:** application/service registered with Keycloak.
- **User:** identity known to the realm.
- **Role:** permission/responsibility mapping.
- **Group:** collection of users that can inherit role mappings.
- **Identity provider:** external system to which authentication may be delegated.
- **Federation:** connection to an external user directory such as LDAP/AD.
- **Access token:** token presented to APIs.
- **ID token:** identity information intended for the client.
- **Refresh token:** obtains a new access token without a fresh interactive login.

## Strong interview observations
- SPA clients are public clients: never place a client secret in Angular code.
- PKCE protects the Authorization Code flow against intercepted authorization codes.
- Client-side guards are UX; backend authorization is security.
- JWT decoding is not JWT validation. The resource server validates signature and claims.
- 401 means authentication failed/missing; 403 means authenticated but insufficient authority.
- Keycloak can broker another enterprise IdP rather than forcing applications to integrate separately with every provider.
