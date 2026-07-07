import { Routes } from '@angular/router';

import { NAVIGATION_ITEMS } from '../../core/navigation/app-navigation';
import { PortfolioPage } from './portfolio-page/portfolio-page';

export const PORTFOLIO_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: NAVIGATION_ITEMS[0].path,
  },
  ...NAVIGATION_ITEMS.map((item) => ({
    path: item.path,
    component: PortfolioPage,
    data: {
      navigationItem: item,
    },
  })),
];
