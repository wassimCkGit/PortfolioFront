import { DOCUMENT } from '@angular/common';
import { Service, computed, inject, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'portfolio.theme';
const THEME_ATTRIBUTE = 'data-theme';

@Service()
export class ThemeService {
  readonly #document = inject(DOCUMENT);
  readonly #state = signal<ThemeMode>('light');
  readonly #window = this.#document.defaultView;

  readonly mode = this.#state.asReadonly();
  readonly isDark = computed(() => this.#state() === 'dark');

  initialize(): void {
    const theme = this.#readAppliedTheme() ?? this.#readStoredTheme() ?? this.#readSystemTheme();
    this.#applyTheme(theme, false);
    this.#bindToSystemPreference();
  }

  toggleTheme(): void {
    this.setTheme(this.isDark() ? 'light' : 'dark');
  }

  setTheme(theme: ThemeMode): void {
    this.#applyTheme(theme, true);
  }

  #applyTheme(theme: ThemeMode, persist: boolean): void {
    this.#state.set(theme);
    this.#document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
    this.#document.documentElement.style.colorScheme = theme;

    if (persist) {
      this.#window?.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }

  #readAppliedTheme(): ThemeMode | null {
    const appliedTheme = this.#document.documentElement.getAttribute(THEME_ATTRIBUTE);
    return appliedTheme === 'dark' || appliedTheme === 'light' ? appliedTheme : null;
  }

  #readStoredTheme(): ThemeMode | null {
    const storedTheme = this.#window?.localStorage.getItem(THEME_STORAGE_KEY);
    return storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : null;
  }

  #readSystemTheme(): ThemeMode {
    return this.#window?.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  #bindToSystemPreference(): void {
    const mediaQuery = this.#window?.matchMedia('(prefers-color-scheme: dark)');

    if (!mediaQuery) {
      return;
    }

    mediaQuery.addEventListener('change', (event) => {
      if (this.#readStoredTheme()) {
        return;
      }

      this.#applyTheme(event.matches ? 'dark' : 'light', false);
    });
  }
}
