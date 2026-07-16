import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

import { environment } from '../../../../environments/environment';

export interface ApiConfig {
  readonly apiUrl: string;
}

export const API_CONFIG = new InjectionToken<ApiConfig>('API_CONFIG');

export function provideApiConfig(config: ApiConfig = { apiUrl: environment.apiUrl }): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: API_CONFIG,
      useValue: config,
    },
  ]);
}
