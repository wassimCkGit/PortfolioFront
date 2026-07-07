import { OpenIdConfiguration } from 'angular-auth-oidc-client';

import { environment } from '../../../environments/environment';

export function buildOidcConfiguration(): OpenIdConfiguration {
  return {
    authority: environment.oidc.authority,
    redirectUrl: environment.oidc.redirectUri,
    postLogoutRedirectUri: environment.oidc.postLogoutRedirectUri,
    clientId: environment.oidc.clientId,
    responseType: environment.oidc.responseType,
    scope: environment.oidc.scope,
    secureRoutes: environment.oidc.secureRoutes ? [...environment.oidc.secureRoutes] : [],
    silentRenew: true,
    useRefreshToken: true,
    autoUserInfo: true,
    renewUserInfoAfterTokenRenew: true,
    triggerAuthorizationResultEvent: false,
    historyCleanupOff: false,
    startCheckSession: false,
    customParamsAuthRequest: {
      response_mode: 'query',
    },
  };
}
