import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';

import { CurrentUserResponse, ProfileDetailsResponse } from '../../../core/api/models/generated';
import { getApiErrorMessage } from '../../../core/api/core/api-user-message';
import { MeService } from '../../../core/api/services/me.service';
import { ProfileService } from '../../../core/api/services/profile.service';
import { NavigationItem } from '../../../core/navigation/navigation-item';
import { StatusMessage } from '../../../shared/ui/status-message/status-message';

interface OverviewData {
  readonly profile: ProfileDetailsResponse;
  readonly user: CurrentUserResponse;
}

interface OverviewState {
  readonly data: OverviewData | null;
  readonly errorMessage: string | null;
  readonly status: 'loading' | 'success' | 'error';
}

@Component({
  selector: 'app-overview-page',
  imports: [StatusMessage],
  templateUrl: './overview-page.html',
  styleUrl: './overview-page.scss',
})
export class OverviewPage implements OnInit {
  readonly #destroyRef = inject(DestroyRef);
  readonly #meService = inject(MeService);
  readonly #profileService = inject(ProfileService);
  readonly #route = inject(ActivatedRoute);
  readonly #state = signal<OverviewState>({
    data: null,
    errorMessage: null,
    status: 'loading',
  });

  readonly state = this.#state.asReadonly();
  readonly section = computed(() => this.#route.snapshot.data['navigationItem'] as NavigationItem);

  ngOnInit(): void {
    forkJoin({
      profile: this.#profileService.getProfileDetails(),
      user: this.#meService.getCurrentUser(),
    })
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe({
        next: (data) => {
          this.#state.set({
            data,
            errorMessage: null,
            status: 'success',
          });
        },
        error: (error: unknown) => {
          this.#state.set({
            data: null,
            errorMessage: getApiErrorMessage(error, 'Unable to load the overview right now.'),
            status: 'error',
          });
        },
      });
  }
}
