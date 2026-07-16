import type { AppEnvironment } from './environment.model';

export type { AppEnvironment, AuthMode, OidcEnvironmentConfig } from './environment.model';

export const environment: AppEnvironment = {
  apiUrl: 'https://localhost:32768',
  apiBaseUrl: 'https://localhost:32768',
  production: true,
  appName: 'Interactive CV Portfolio',
  oidc: {
    mode: 'mock',
    authority: 'https://your-issuer.example.com',
    clientId: 'portfolio-front',
    redirectUri: 'http://localhost:4200/login',
    postLogoutRedirectUri: 'http://localhost:4200/',
    scope: 'openid profile email',
    responseType: 'code',
  },
};
