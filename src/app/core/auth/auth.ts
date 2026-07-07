import { Service, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { OidcSecurityService, UserDataResult } from 'angular-auth-oidc-client';
import { combineLatest, firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthenticatedUser } from './authenticated-user';

interface AuthState {
  readonly accessToken: string | null;
  readonly error: string | null;
  readonly isLoading: boolean;
  readonly user: AuthenticatedUser | null;
}

interface PersistedSession {
  readonly accessToken: string;
  readonly user: AuthenticatedUser;
}

type OidcClaims = Record<string, unknown>;

const AUTH_SESSION_STORAGE_KEY = 'portfolio.auth.session';
const AUTH_RETURN_URL_STORAGE_KEY = 'portfolio.auth.return-url';

@Service()
export class AuthService {
  readonly #router = inject(Router);
  readonly #oidcSecurityService = inject(OidcSecurityService);
  readonly #state = signal<AuthState>({
    accessToken: null,
    error: null,
    isLoading: false,
    user: null,
  });

  readonly isAuthenticated = () => this.#state().user !== null;
  readonly user = () => this.#state().user;
  readonly isLoading = () => this.#state().isLoading;
  readonly error = () => this.#state().error;

  constructor() {
    if (environment.oidc.mode === 'oidc') {
      combineLatest([
        this.#oidcSecurityService.isAuthenticated$,
        this.#oidcSecurityService.userData$,
        this.#oidcSecurityService.getAccessToken(),
      ])
        .pipe(takeUntilDestroyed())
        .subscribe(([authResult, userDataResult, accessToken]) => {
          this.#state.update((state) => ({
            ...state,
            accessToken: accessToken || null,
            user: authResult.isAuthenticated ? this.#mapUserData(userDataResult) : null,
          }));
        });
    }
  }

  async initialize(): Promise<void> {
    if (environment.oidc.mode === 'mock') {
      this.#restorePersistedSession();
      return;
    }

    this.#state.update((state) => ({
      ...state,
      error: null,
      isLoading: true,
    }));

    try {
      await firstValueFrom(this.#oidcSecurityService.preloadAuthWellKnownDocument());
      const loginResponse = await firstValueFrom(this.#oidcSecurityService.checkAuth());

      this.#state.update((state) => ({
        ...state,
        error: loginResponse.errorMessage ?? null,
        isLoading: false,
      }));

      if (loginResponse.isAuthenticated) {
        await this.#navigateToStoredReturnUrl();
      }
    } catch (error: unknown) {
      this.#state.update((state) => ({
        ...state,
        error: this.#toErrorMessage(error),
        isLoading: false,
      }));
    }
  }

  async login(returnUrl: string): Promise<void> {
    this.#setLoadingState();
    this.#clearError();
    sessionStorage.setItem(AUTH_RETURN_URL_STORAGE_KEY, returnUrl);

    if (environment.oidc.mode === 'mock') {
      const mockUser: AuthenticatedUser = {
        id: 'portfolio-owner',
        name: 'Portfolio Owner',
        email: 'owner@example.com',
        headline: 'Senior Angular Engineer',
        roles: ['admin'],
      };

      this.#persistSession({
        accessToken: 'mock-access-token',
        user: mockUser,
      });
      this.#state.set({
        accessToken: 'mock-access-token',
        error: null,
        isLoading: false,
        user: mockUser,
      });
      await this.#router.navigateByUrl(returnUrl);
      return;
    }

    this.#oidcSecurityService.authorize(undefined, {
      redirectUrl: environment.oidc.redirectUri,
    });
  }

  async logout(): Promise<void> {
    this.#clearPersistedSession();
    this.#state.set({
      accessToken: null,
      error: null,
      isLoading: false,
      user: null,
    });

    if (environment.oidc.mode === 'mock') {
      await this.#router.navigateByUrl('/');
      return;
    }

    this.#oidcSecurityService.logoff().subscribe({
      error: (error: unknown) => {
        this.#state.update((state) => ({
          ...state,
          error: this.#toErrorMessage(error),
        }));
      },
    });
  }

  #mapUserData(userDataResult: UserDataResult): AuthenticatedUser | null {
    const rawUser = userDataResult.userData;

    if (!rawUser || typeof rawUser !== 'object') {
      return null;
    }

    const claims = rawUser as OidcClaims;
    const realmAccess = this.#readRecord(claims['realm_access']);
    const rolesValue = realmAccess?.['roles'];
    const roles = Array.isArray(rolesValue) ? rolesValue.filter((role): role is string => typeof role === 'string') : [];

    return {
      id: this.#readString(claims['sub']) ?? this.#readString(claims['preferred_username']) ?? 'unknown-user',
      name:
        this.#readString(claims['name']) ??
        this.#readString(claims['preferred_username']) ??
        this.#readString(claims['email']) ??
        'Authenticated user',
      email: this.#readString(claims['email']) ?? '',
      headline: this.#readString(claims['preferred_username']) ?? 'OIDC user',
      roles,
    };
  }

  async #navigateToStoredReturnUrl(): Promise<void> {
    const returnUrl = sessionStorage.getItem(AUTH_RETURN_URL_STORAGE_KEY);

    if (!returnUrl) {
      return;
    }

    sessionStorage.removeItem(AUTH_RETURN_URL_STORAGE_KEY);

    if (returnUrl !== this.#router.url) {
      await this.#router.navigateByUrl(returnUrl);
    }
  }

  #restorePersistedSession(): void {
    const storedSession = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);

    if (!storedSession) {
      return;
    }

    try {
      const session = JSON.parse(storedSession) as PersistedSession;
      this.#state.set({
        accessToken: session.accessToken,
        error: null,
        isLoading: false,
        user: session.user,
      });
    } catch {
      this.#clearPersistedSession();
    }
  }

  #persistSession(session: PersistedSession): void {
    localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
  }

  #clearPersistedSession(): void {
    localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_RETURN_URL_STORAGE_KEY);
  }

  #setLoadingState(): void {
    this.#state.update((state) => ({
      ...state,
      error: null,
      isLoading: true,
    }));
  }

  #clearError(): void {
    this.#state.update((state) => ({
      ...state,
      error: null,
    }));
  }

  #readString(value: unknown): string | null {
    return typeof value === 'string' && value.length > 0 ? value : null;
  }

  #readRecord(value: unknown): Record<string, unknown> | null {
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  }

  #toErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message) {
      return error.message;
    }

    return 'The OIDC flow failed before authentication could complete.';
  }
}
