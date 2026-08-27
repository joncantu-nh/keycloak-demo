import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section>
      <h2>Access Denied</h2>

      <p>
        You are authenticated, but you do not have the required role
        to access this page.
      </p>

      <a routerLink="/">Return to home</a>
    </section>
  `
})
export class ForbiddenComponent {}
