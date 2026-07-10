import { Component, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AuthService } from '../../auth/auth';
import { NAVIGATION_ITEMS } from '../../navigation/app-navigation';
import { Navbar } from '../navbar/navbar';
import { SideMenu } from '../side-menu/side-menu';

@Component({
  selector: 'app-app-shell',
  imports: [Navbar, RouterOutlet, SideMenu],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
})
export class AppShell {
  readonly #authService = inject(AuthService);
  readonly menuOpen = signal(false);
  readonly sidebarCollapsed = signal(false);
  readonly user = this.#authService.user;
  readonly navigationItems = computed(() => {
    const roles = this.user()?.roles ?? [];

    return NAVIGATION_ITEMS.filter((item) => {
      if (!item.requiredRole) {
        return true;
      }

      return roles.includes(item.requiredRole);
    });
  });
  readonly sideMenuCollapsed = computed(() => this.sidebarCollapsed() && !this.menuOpen());

  toggleMenu(): void {
    this.menuOpen.update((value) => !value);
  }

  toggleSidebarCollapse(): void {
    this.sidebarCollapsed.update((value) => !value);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): Promise<void> {
    return this.#authService.logout();
  }
}
