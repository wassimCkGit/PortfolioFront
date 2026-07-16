import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { MeClaim, MeResponse } from './me-response';

@Service()
export class MeApiService {
  readonly #http = inject(HttpClient);

  getMe(): Observable<MeResponse> {
    return this.#http.get<unknown>(buildApiUrl('/api/me')).pipe(map((response) => parseMeResponse(response)));
  }
}

function buildApiUrl(path: string): string {
  const normalizedBaseUrl = environment.apiBaseUrl.endsWith('/')
    ? environment.apiBaseUrl.slice(0, -1)
    : environment.apiBaseUrl;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  return `${normalizedBaseUrl}${normalizedPath}`;
}

function parseMeResponse(value: unknown): MeResponse {
  if (!isRecord(value)) {
    throw new Error('Received an unexpected /api/me response.');
  }

  const isAuthenticated = value['isAuthenticated'];
  // const authenticationType = value['authenticationType'];
  const name = value['name'];
  const claimsValue = value['claims'];

  if (
    typeof isAuthenticated !== 'boolean' ||
    // !isNullableString(authenticationType) ||
    !isNullableString(name) ||
    !Array.isArray(claimsValue)
  ) {
    throw new Error('Received an unexpected /api/me response.');
  }

  return {
    isAuthenticated,
    authenticationType: null,
    name,
    claims: claimsValue.map((claim) => parseClaim(claim)),
  };
}

function parseClaim(value: unknown): MeClaim {
  if (!isRecord(value)) {
    throw new Error('Received an unexpected /api/me response.');
  }

  const type = value['type'];
  const claimValue = value['value'];

  if (typeof type !== 'string' || typeof claimValue !== 'string') {
    throw new Error('Received an unexpected /api/me response.');
  }

  return {
    type,
    value: claimValue,
  };
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
