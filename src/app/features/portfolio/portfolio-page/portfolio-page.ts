import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { NavigationItem } from '../../../core/navigation/navigation-item';

@Component({
  selector: 'app-portfolio-page',
  imports: [RouterLink],
  templateUrl: './portfolio-page.html',
  styleUrl: './portfolio-page.scss',
})
export class PortfolioPage {
  readonly #route = inject(ActivatedRoute);
  readonly section = computed(() => this.#route.snapshot.data['navigationItem'] as NavigationItem);
}
