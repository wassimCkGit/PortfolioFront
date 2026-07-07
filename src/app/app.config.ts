import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideAppInitializer, provideBrowserGlobalErrorListeners, inject } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAuth } from 'angular-auth-oidc-client';

import { AuthService } from './core/auth/auth';
import { authTokenInterceptor } from './core/auth/auth-token-interceptor';
import { buildOidcConfiguration } from './core/auth/oidc-auth.config';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAuth({
      config: buildOidcConfiguration(),
    }),
    provideHttpClient(withInterceptors([authTokenInterceptor])),
    AuthService,
    provideAppInitializer(() => inject(AuthService).initialize()),
  ]
};
