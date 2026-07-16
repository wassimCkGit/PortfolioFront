export type AuthMode = 'mock' | 'oidc';

export interface OidcEnvironmentConfig {
  readonly mode: AuthMode;
  readonly authority: string;
  readonly clientId: string;
  readonly redirectUri: string;
  readonly postLogoutRedirectUri: string;
  readonly scope: string;
  readonly responseType: 'code';
  readonly secureRoutes?: readonly string[];
}

export interface AppEnvironment {
  readonly apiUrl: string;
  readonly apiBaseUrl: string;
  readonly production: boolean;
  readonly appName: string;
  readonly oidc: OidcEnvironmentConfig;
}
