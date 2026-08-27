import { Routes } from "@angular/router";
import { MessagePageComponent } from "./components/message-page.component";
import { roleGuard } from "./guards/role.guard";
import { ForbiddenComponent } from './pages/forbidden/forbidden.component';

export const routes: Routes = [
  {
    path: "profile",
    component: MessagePageComponent,
    data: { endpoint: "profile", title: "Authenticated API" },
    canActivate: [roleGuard],
  },
  {
    path: "analyst",
    component: MessagePageComponent,
    data: { endpoint: "analyst", title: "Analyst API", role: "analyst" },
    canActivate: [roleGuard],
  },
  {
    path: "admin",
    component: MessagePageComponent,
    data: { endpoint: "admin", title: "Admin API", role: "admin" },
    canActivate: [roleGuard],
  },
  {
    path: "forbidden",
    component: ForbiddenComponent
  },
  { path: "**", redirectTo: "" },
];
