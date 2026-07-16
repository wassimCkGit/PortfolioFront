import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { CurrentUserResponse, UpsertUserConsentsRequest } from '../models/generated';
import { ApiClient } from '../core/api-client';

@Service()
export class MeService {
  readonly #apiClient = inject(ApiClient);

  getCurrentUser(): Observable<CurrentUserResponse> {
    return this.#apiClient.get<CurrentUserResponse>('/api/me');
  }

  saveConsents(request: UpsertUserConsentsRequest): Observable<void> {
    return this.#apiClient.postVoid('/api/me/consents', request);
  }
}
