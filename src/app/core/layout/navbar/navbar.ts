import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthenticatedUser } from '../../auth/authenticated-user';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  readonly authenticated = input(false);
  readonly menuExpanded = input(false);
  readonly user = input<AuthenticatedUser | null>(null);
  readonly signOut = output<void>();
  readonly toggleMenu = output<void>();
}
