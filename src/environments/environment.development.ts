import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  apiUrl: 'http://localhost:5000',
  apiBaseUrl: 'http://localhost:5000',
  production: false,
  appName: 'Interactive CV Portfolio',
  oidc: {
    mode: 'oidc',
    authority: 'http://100.125.173.82:8080/realms/Portfolio-web',
    clientId: 'dev',
    redirectUri: 'https://isographical-fervid-gertrud.ngrok-free.dev/login',
    postLogoutRedirectUri: 'https://isographical-fervid-gertrud.ngrok-free.dev/',
    scope: 'openid profile acr basic web-origins portfolio-api-audience email',
    responseType: 'code',
    secureRoutes: ['http://localhost:5000'],
  },
};
