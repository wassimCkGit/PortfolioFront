import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthenticatedUser } from '../../auth/authenticated-user';
import { ThemeService } from '../../theme/theme.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  readonly #themeService = inject(ThemeService);
  readonly authenticated = input(false);
  readonly menuExpanded = input(false);
  readonly sidebarCollapsed = input(false);
  readonly user = input<AuthenticatedUser | null>(null);
  readonly isDarkTheme = this.#themeService.isDark;
  readonly themeToggleLabel = computed(() =>
    this.isDarkTheme() ? 'Switch to light mode' : 'Switch to dark mode',
  );
  readonly signOut = output<void>();
  readonly toggleMenu = output<void>();
  readonly toggleSidebar = output<void>();

  toggleTheme(): void {
    this.#themeService.toggleTheme();
  }
}
