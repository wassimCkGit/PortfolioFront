import { Type } from '@angular/core';
import { Routes } from '@angular/router';

import { AdminPage } from '../admin/admin-page/admin-page';
import { ContactPage } from '../contact/contact-page/contact-page';
import { ExperiencePage } from '../experience/experience-page/experience-page';
import { NAVIGATION_ITEMS } from '../../core/navigation/app-navigation';
import { OverviewPage } from '../overview/overview-page/overview-page';
import { SkillsPage } from '../skills/skills-page/skills-page';
import { PortfolioPage } from './portfolio-page/portfolio-page';

const overviewNavigationItem = NAVIGATION_ITEMS.find((item) => item.path === 'overview');
const handledComponentsByPath = new Map<string, Type<unknown>>([
  ['experience', ExperiencePage],
  ['skills', SkillsPage],
  ['contact', ContactPage],
  ['admin', AdminPage],
]);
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
    component: handledComponentsByPath.get(item.path) ?? PortfolioPage,
    data: {
      navigationItem: item,
    },
  })),
];
