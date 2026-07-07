import { Component, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { AuthService } from '../../../../core/auth/auth';
import { StatusMessage } from '../../../../shared/ui/status-message/status-message';

@Component({
  selector: 'app-login-page',
  imports: [RouterLink, StatusMessage],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
})
export class LoginPage {
  readonly #authService = inject(AuthService);
  readonly #route = inject(ActivatedRoute);
  readonly loginButton = viewChild<ElementRef<HTMLButtonElement>>('loginButton');
  readonly isLoading = this.#authService.isLoading;
  readonly error = this.#authService.error;

  constructor() {
    afterNextRender(() => {
      this.loginButton()?.nativeElement.focus();
    });
  }

  login(): Promise<void> {
    const returnUrl = this.#route.snapshot.queryParamMap.get('returnUrl') ?? '/app/overview';
    return this.#authService.login(returnUrl);
  }
}
