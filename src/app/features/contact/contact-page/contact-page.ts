import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';

import { ProfileDetailsResponse, ProfileLanguageResponse } from '../../../core/api/models/generated';
import { ProfileService } from '../../../core/api/services/profile.service';
import { getApiErrorMessage } from '../../../core/api/core/api-user-message';
import { NavigationItem } from '../../../core/navigation/navigation-item';
import { StatusMessage } from '../../../shared/ui/status-message/status-message';

interface ContactData {
  readonly details: ProfileDetailsResponse;
  readonly languages: ProfileLanguageResponse[];
}

interface ContactState {
  readonly data: ContactData | null;
  readonly errorMessage: string | null;
  readonly status: 'loading' | 'success' | 'error';
}

@Component({
  selector: 'app-contact-page',
  imports: [StatusMessage],
  templateUrl: './contact-page.html',
  styleUrl: './contact-page.scss',
})
export class ContactPage implements OnInit {
  readonly #destroyRef = inject(DestroyRef);
  readonly #profileService = inject(ProfileService);
  readonly #route = inject(ActivatedRoute);
  readonly #state = signal<ContactState>({
    data: null,
    errorMessage: null,
    status: 'loading',
  });

  readonly section = computed(() => this.#route.snapshot.data['navigationItem'] as NavigationItem);
  readonly state = this.#state.asReadonly();

  ngOnInit(): void {
    forkJoin({
      details: this.#profileService.getProfileDetails(),
      languages: this.#profileService.getLanguages(),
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
            errorMessage: getApiErrorMessage(error, 'Unable to load contact details right now.'),
            status: 'error',
          });
        },
      });
  }
}
