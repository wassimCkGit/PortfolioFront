import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  apiBaseUrl: 'https://localhost:32770',
  production: false,
  appName: 'Interactive CV Portfolio',
  oidc: {
    mode: 'oidc',
    authority: 'http://100.125.173.82:8080/realms/Portfolio-web',
    clientId: 'dev',
    redirectUri: 'https://isographical-fervid-gertrud.ngrok-free.dev/',
    postLogoutRedirectUri: 'https://isographical-fervid-gertrud.ngrok-free.dev/',
    scope: 'openid profile acr basic web-origins portfolio-api-audience email',
    responseType: 'code',
    secureRoutes: ['https://localhost:32770'],
  },
};
