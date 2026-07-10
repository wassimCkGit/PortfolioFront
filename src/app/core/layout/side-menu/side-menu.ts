import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { NavigationItem } from '../../navigation/navigation-item';

@Component({
  selector: 'app-side-menu',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './side-menu.html',
  styleUrl: './side-menu.scss',
})
export class SideMenu {
  readonly collapsed = input(false);
  readonly mobileOpen = input(false);
  readonly items = input.required<readonly NavigationItem[]>();
  readonly navigate = output<void>();
}
