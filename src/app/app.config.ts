import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideAppInitializer, provideBrowserGlobalErrorListeners, inject } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAuth } from 'angular-auth-oidc-client';

import { provideApiConfig } from './core/api/core/api.config';
import { apiAuthInterceptor } from './core/api/core/auth.interceptor';
import { apiErrorInterceptor } from './core/api/core/api-error.interceptor';
import { AuthService } from './core/auth/auth';
import { buildOidcConfiguration } from './core/auth/oidc-auth.config';
import { ThemeService } from './core/theme/theme.service';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAuth({
      config: buildOidcConfiguration(),
    }),
    provideApiConfig(),
    provideHttpClient(withInterceptors([apiAuthInterceptor, apiErrorInterceptor])),
    AuthService,
    ThemeService,
    provideAppInitializer(() => inject(AuthService).initialize()),
    provideAppInitializer(() => inject(ThemeService).initialize()),
  ]
};
