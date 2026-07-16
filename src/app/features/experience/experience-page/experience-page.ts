import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ProfileExperienceResponse } from '../../../core/api/models/generated';
import { ProfileService } from '../../../core/api/services/profile.service';
import { getApiErrorMessage } from '../../../core/api/core/api-user-message';
import { NavigationItem } from '../../../core/navigation/navigation-item';
import { StatusMessage } from '../../../shared/ui/status-message/status-message';

interface ExperienceState {
  readonly data: ProfileExperienceResponse[];
  readonly errorMessage: string | null;
  readonly status: 'loading' | 'success' | 'error';
}

@Component({
  selector: 'app-experience-page',
  imports: [StatusMessage],
  templateUrl: './experience-page.html',
  styleUrl: './experience-page.scss',
})
export class ExperiencePage implements OnInit {
  readonly #destroyRef = inject(DestroyRef);
  readonly #profileService = inject(ProfileService);
  readonly #route = inject(ActivatedRoute);
  readonly #state = signal<ExperienceState>({
    data: [],
    errorMessage: null,
    status: 'loading',
  });

  readonly section = computed(() => this.#route.snapshot.data['navigationItem'] as NavigationItem);
  readonly state = this.#state.asReadonly();

  ngOnInit(): void {
    this.#profileService
      .getExperience()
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
            data: [],
            errorMessage: getApiErrorMessage(error, 'Unable to load experience right now.'),
            status: 'error',
          });
        },
      });
  }
}
