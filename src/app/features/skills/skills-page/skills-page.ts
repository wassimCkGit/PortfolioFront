import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { SkillCategoryResponse } from '../../../core/api/models/generated';
import { ProfileService } from '../../../core/api/services/profile.service';
import { getApiErrorMessage } from '../../../core/api/core/api-user-message';
import { NavigationItem } from '../../../core/navigation/navigation-item';
import { StatusMessage } from '../../../shared/ui/status-message/status-message';

interface SkillsState {
  readonly data: SkillCategoryResponse[];
  readonly errorMessage: string | null;
  readonly status: 'loading' | 'success' | 'error';
}

@Component({
  selector: 'app-skills-page',
  imports: [StatusMessage],
  templateUrl: './skills-page.html',
  styleUrl: './skills-page.scss',
})
export class SkillsPage implements OnInit {
  readonly #destroyRef = inject(DestroyRef);
  readonly #profileService = inject(ProfileService);
  readonly #route = inject(ActivatedRoute);
  readonly #state = signal<SkillsState>({
    data: [],
    errorMessage: null,
    status: 'loading',
  });

  readonly section = computed(() => this.#route.snapshot.data['navigationItem'] as NavigationItem);
  readonly state = this.#state.asReadonly();

  ngOnInit(): void {
    this.#profileService
      .getSkills()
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
            errorMessage: getApiErrorMessage(error, 'Unable to load skills right now.'),
            status: 'error',
          });
        },
      });
  }
}
