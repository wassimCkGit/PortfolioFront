import { Routes } from '@angular/router';

import { NAVIGATION_ITEMS } from '../../core/navigation/app-navigation';
import { OverviewPage } from '../overview/overview-page/overview-page';
import { PortfolioPage } from './portfolio-page/portfolio-page';

const overviewNavigationItem = NAVIGATION_ITEMS.find((item) => item.path === 'overview');
const portfolioNavigationItems = NAVIGATION_ITEMS.filter((item) => item.path !== 'overview');

export const PORTFOLIO_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: NAVIGATION_ITEMS[0].path,
  },
  ...(overviewNavigationItem
    ? [
        {
          path: overviewNavigationItem.path,
          component: OverviewPage,
          data: {
            navigationItem: overviewNavigationItem,
          },
        },
      ]
    : []),
  ...portfolioNavigationItems.map((item) => ({
    path: item.path,
    component: PortfolioPage,
    data: {
      navigationItem: item,
    },
  })),
];
