import { Component, signal } from "@angular/core";
import { JsonPipe } from "@angular/common";
import { RouterLink, RouterOutlet } from "@angular/router";
import { AuthService } from "./services/auth.service";
import { ApiService } from "./services/api.service";
import { HttpErrorResponse } from "@angular/common/http";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterLink, RouterOutlet, JsonPipe],
  template: `
    <main>
      <h1>Finance Keycloak Learning App</h1>
      <p class="subtitle">
        Angular → OpenID Connect → Keycloak → JWT → Spring Security
      </p>

      <section class="card">
        <h2>Authentication</h2>
        <p>
          <strong>Status:</strong>
          {{ auth.authenticated() ? "AUTHENTICATED" : "ANONYMOUS" }}
        </p>
        @if (auth.authenticated()) {
          <p>
            <strong>User:</strong> {{ auth.profile()?.firstName }}
            {{ auth.profile()?.lastName }} ({{ auth.profile()?.username }})
          </p>
          <p><strong>Realm roles:</strong> {{ auth.roles().join(", ") }}</p>
          <button (click)="auth.logout()">Logout</button>
        } @else {
          <button (click)="auth.login()">Login with Keycloak</button>
        }
      </section>

      <section class="card">
        <h2>Authorization demonstrations</h2>
        <nav>
          <button (click)="callPublic()">Public API</button>
          <a routerLink="/profile">Authenticated API</a>
          <a routerLink="/analyst">Analyst route</a>
          <a routerLink="/admin">Admin route</a>
        </nav>
        @if (publicResult()) {
          <pre>{{ publicResult() | json }}</pre>
        }
      </section>

      <section class="card">
        <h2>Backend authorization demonstrations</h2>

        <p>
          These buttons call Spring directly instead of using an Angular
          protected route. This allows us to observe the actual HTTP response
          produced by Spring Security.
        </p>

        @if (auth.authenticated()) {
          <nav>
            <button (click)="callAnalystDirectly()">
              Call Analyst API directly
            </button>

            <button (click)="callAdminDirectly()">
              Call Admin API directly
            </button>
          </nav>
        } @else {
          <p>Log in first to test protected backend endpoints.</p>
        }

        @if (directApiResult()) {
          <h3>Backend response</h3>
          <pre>{{ directApiResult() | json }}</pre>
        }

        @if (directApiError()) {
          <h3>Backend rejected the request</h3>
          <pre>{{ directApiError() }}</pre>
        }
      </section>

      <router-outlet />

      @if (auth.authenticated()) {
        <section class="card">
          <h2>Decoded access-token payload</h2>
          <p>
            This is the JWT payload already parsed by keycloak-js. Do not treat
            client-side decoding as server-side validation.
          </p>
          <pre>{{ auth.tokenPayload() | json }}</pre>
        </section>
      }
    </main>
  `,
})
export class AppComponent {
  readonly publicResult = signal<object | null>(null);
  readonly directApiResult = signal<object | null>(null);
  readonly directApiError = signal<string | null>(null);

  constructor(
    public readonly auth: AuthService,
    private readonly api: ApiService,
  ) {}

  callPublic(): void {
    this.api.publicMessage().subscribe((value) => {
      this.publicResult.set(value);
    });
  }

  callAnalystDirectly(): void {
    this.directApiResult.set(null);
    this.directApiError.set(null);

    this.api.analyst().subscribe({
      next: (value) => {
        this.directApiResult.set(value);
      },
      error: (error: HttpErrorResponse) => {
        this.directApiError.set(`${error.status} ${error.statusText}`);
      },
    });
  }

  callAdminDirectly(): void {
    this.directApiResult.set(null);
    this.directApiError.set(null);

    this.api.admin().subscribe({
      next: (value) => {
        this.directApiResult.set(value);
      },
      error: (error: HttpErrorResponse) => {
        this.directApiError.set(`${error.status} ${error.statusText}`);
      },
    });
  }
}
