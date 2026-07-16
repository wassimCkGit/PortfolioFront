import { HttpClient, HttpParams } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_CONFIG } from './api.config';

type ApiQueryPrimitive = boolean | number | string;
type ApiQueryValue = ApiQueryPrimitive | null | readonly ApiQueryPrimitive[] | undefined;
export type ApiQueryParams = Readonly<Record<string, ApiQueryValue>>;

@Service()
export class ApiClient {
  readonly #http = inject(HttpClient);
  readonly #config = inject(API_CONFIG);

  get<TResponse>(path: string, options?: { readonly params?: ApiQueryParams }): Observable<TResponse> {
    return this.#http.get<TResponse>(this.#buildUrl(path), {
      params: this.#buildParams(options?.params),
    });
  }

  post<TRequest, TResponse>(path: string, body: TRequest, options?: { readonly params?: ApiQueryParams }): Observable<TResponse> {
    return this.#http.post<TResponse>(this.#buildUrl(path), body, {
      params: this.#buildParams(options?.params),
    });
  }

  postVoid<TRequest>(path: string, body: TRequest, options?: { readonly params?: ApiQueryParams }): Observable<void> {
    return this.#http.post<void>(this.#buildUrl(path), body, {
      params: this.#buildParams(options?.params),
    });
  }

  #buildUrl(path: string): string {
    const normalizedBaseUrl = this.#config.apiUrl.endsWith('/') ? this.#config.apiUrl.slice(0, -1) : this.#config.apiUrl;
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;

    return `${normalizedBaseUrl}${normalizedPath}`;
  }

  #buildParams(params: ApiQueryParams | undefined): HttpParams | undefined {
    if (!params) {
      return undefined;
    }

    let httpParams = new HttpParams();

    for (const [key, rawValue] of Object.entries(params)) {
      if (rawValue === null || rawValue === undefined) {
        continue;
      }

      if (Array.isArray(rawValue)) {
        for (const item of rawValue) {
          httpParams = httpParams.append(key, String(item));
        }

        continue;
      }

      httpParams = httpParams.set(key, String(rawValue));
    }

    return httpParams;
  }
}
