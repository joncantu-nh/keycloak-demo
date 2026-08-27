# Finance Keycloak Learning Demo

A deliberately small learning project showing the full browser-to-API security path:

`Angular SPA -> OpenID Connect Authorization Code + PKCE -> Keycloak -> access-token JWT -> Spring Boot Resource Server -> role authorization`

## What this teaches

- Realm, client, user, realm-role, token, issuer, and OIDC terminology.
- Why an Angular SPA is a public client and must not contain a client secret.
- Authorization Code flow with PKCE.
- Login/logout and SSO through Keycloak.
- Access-token inspection in Angular.
- Sending `Authorization: Bearer <token>` to a REST API.
- Spring Security JWT validation using Keycloak's OIDC issuer metadata/JWKs.
- Converting Keycloak `realm_access.roles` into Spring `ROLE_*` authorities.
- Angular route guards versus backend authorization (the backend is the security boundary).
- Unit/security testing without needing a live Keycloak instance.

## Prerequisites

- Docker Desktop (or compatible Docker engine + Compose)
- Node.js compatible with Angular 20
- Java 17+
- Maven 3.6.3+

## 1. Start Keycloak

From the project root:

```bash
docker compose up -d
```

Open the Keycloak admin console at `http://localhost:8080/admin/`.

Admin console credentials:

- username: `admin`
- password: `admin`

The realm is automatically imported from `keycloak/finance-demo-realm.json`.

## 2. Start the Spring Boot API

```bash
cd backend
mvn spring-boot:run
```

It listens on `http://localhost:8081`.

## 3. Start Angular

In another terminal:

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200`.

## Demo users

| User | Password | Realm roles | Teaching purpose |
|---|---|---|---|
| `jon` | `demo` | `user`, `analyst` | Analyst can access `/profile` and `/analyst`, but not `/admin`. |
| `alice` | `demo` | `user`, `analyst`, `admin` | Admin can access all protected endpoints. |

These are intentionally trivial LOCAL DEMO passwords. Never use this pattern in production.

## Experiments to perform

1. Open Angular anonymously and invoke **Public API**.
2. Try a protected route and observe the route guard. For example, a route that has a protected role guard:
`http://localhost:4200/analyst`
or:
`http://localhost:4200/admin`
3. Log in as `jon` and inspect the decoded access-token payload.
4. Find `realm_access.roles` in the token.
5. Open **Analyst route**: Angular allows it, the interceptor attaches the JWT, and Spring accepts the `analyst` role.
6. Open **Admin route** as `jon`: Angular blocks it.
7. Log out and log in as `alice`; the Admin route now succeeds.
8. In the Keycloak Admin Console, remove `analyst` from `jon`, log out/in again, and observe the new token and changed behavior.
9. In browser DevTools -> Network, inspect the API request and locate the `Authorization: Bearer ...` header.
10. Change the backend required role and rerun the security tests before trying it manually.

## Security boundary to remember

The Angular route guard improves UX but is **not** trusted authorization. A user controls their own browser. The Spring API independently validates the JWT signature/issuer and enforces roles. That server-side check is the actual security boundary.

## Angular tests

```bash
cd frontend
npm test
```

Tests demonstrate:

- authenticated vs anonymous Keycloak initialization;
- profile loading;
- realm-role checks;
- token refresh;
- route authorization;
- automatic Bearer-token attachment.

The Keycloak object is mocked. A unit test should not require the identity server just to verify application behavior.

## Spring tests

```bash
cd backend
mvn test
```

Tests demonstrate:

- conversion of Keycloak realm roles to Spring `ROLE_*` authorities;
- public access without a JWT;
- `401 Unauthorized` for an unauthenticated protected request;
- `403 Forbidden` for an authenticated token lacking the required role;
- successful analyst/admin requests with appropriate JWT claims.

`spring-security-test` creates test JWT authentication; the test suite does not depend on a running Keycloak server.

## 401 vs 403 interview point

- **401 Unauthorized** usually means authentication credentials are missing/invalid: "I cannot establish who you are."
- **403 Forbidden** means the caller is authenticated but lacks permission: "I know who you are, but you cannot perform this operation."

## Files worth reading in order

1. `keycloak/finance-demo-realm.json`
2. `frontend/src/app/auth/keycloak.token.ts`
3. `frontend/src/app/services/auth.service.ts`
4. `frontend/src/app/services/auth.interceptor.ts`
5. `frontend/src/app/guards/role.guard.ts`
6. `backend/src/main/resources/application.yml`
7. `backend/src/main/java/com/example/finance/config/SecurityConfig.java`
8. `backend/src/main/java/com/example/finance/web/DemoController.java`
9. The `*.spec.ts` and `*Test.java` files.

## Important production differences

This project optimizes for learning, not production deployment. A production federal system would need items such as TLS everywhere, hardened Keycloak deployment, secure admin access, real identity-provider integration, MFA/policies, lifecycle/provisioning controls, auditing, secret/configuration management, HA/backups, appropriate token/session lifetimes, CORS and redirect URI restrictions, monitoring, patch management, and organization-specific authorization design.

## Why this version uses raw `keycloak-js`

The Angular side intentionally uses the official `keycloak-js` adapter directly. For a learning exercise this exposes the important primitives (`init`, `login`, `logout`, `token`, `tokenParsed`, `hasRealmRole`, and `updateToken`) instead of hiding them behind an Angular integration library. Once these concepts are comfortable, migrating the same design to `keycloak-angular` is a useful second exercise.
