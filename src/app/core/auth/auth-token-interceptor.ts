import { authInterceptor as createOidcAuthInterceptor } from 'angular-auth-oidc-client';

export const authTokenInterceptor = createOidcAuthInterceptor();
