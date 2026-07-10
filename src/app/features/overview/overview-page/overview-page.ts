import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { MeApiService } from '../../../core/api/me-api.service';
import { MeResponse } from '../../../core/api/me-response';
import { NavigationItem } from '../../../core/navigation/navigation-item';
import { StatusMessage } from '../../../shared/ui/status-message/status-message';

interface OverviewState {
  readonly data: MeResponse | null;
  readonly errorMessage: string | null;
  readonly status: 'idle' | 'loading' | 'success' | 'error';
}

@Component({
  selector: 'app-overview-page',
  imports: [StatusMessage],
  templateUrl: './overview-page.html',
  styleUrl: './overview-page.scss',
})
export class OverviewPage {
  readonly #meApiService = inject(MeApiService);
  readonly #route = inject(ActivatedRoute);
  readonly #state = signal<OverviewState>({
    data: null,
    errorMessage: null,
    status: 'idle',
  });

  readonly state = this.#state.asReadonly();
  readonly section = computed(() => this.#route.snapshot.data['navigationItem'] as NavigationItem);

  async loadProfile(): Promise<void> {
    if (this.#state().status === 'loading') {
      return;
    }

    this.#state.set({
      data: null,
      errorMessage: null,
      status: 'loading',
    });

    try {
      const response = await firstValueFrom(this.#meApiService.getMe());

      this.#state.set({
        data: response,
        errorMessage: null,
        status: 'success',
      });
    } catch (error: unknown) {
      this.#state.set({
        data: null,
        errorMessage: this.#toUserErrorMessage(error),
        status: 'error',
      });
    }
  }

  #toUserErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'Unable to reach the API. Confirm the backend is running, CORS allows this origin, and the HTTPS certificate is trusted.';
      }

      if (error.status === 401 || error.status === 403) {
        return 'The API request was not authorized. Sign in again and retry.';
      }
    }

    if (error instanceof Error && error.message === 'Received an unexpected /api/me response.') {
      return 'The API returned data in an unexpected format.';
    }

    return 'Unable to load profile details from the API right now.';
  }
}
