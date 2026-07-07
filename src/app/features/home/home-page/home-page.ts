import { Component, ElementRef, afterNextRender, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/auth';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  readonly #authService = inject(AuthService);
  readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  readonly primaryRoute = computed(() => (this.#authService.isAuthenticated() ? '/app/overview' : '/login'));

  constructor() {
    afterNextRender(() => {
      this.heading()?.nativeElement.focus();
    });
  }
}
