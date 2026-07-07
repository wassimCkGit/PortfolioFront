import { Routes } from '@angular/router';

import { authGuard } from './core/auth/auth-guard';
import { AppShell } from './core/layout/app-shell/app-shell';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./features/home/home.routes').then((module) => module.HOME_ROUTES),
  },
  {
    path: 'login',
    loadChildren: () => import('./features/auth/login/login.routes').then((module) => module.LOGIN_ROUTES),
  },
  {
    path: 'app',
    component: AppShell,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./features/portfolio/portfolio.routes').then((module) => module.PORTFOLIO_ROUTES),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
