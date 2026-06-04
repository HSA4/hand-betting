import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () => import('./pages/landing.page').then((m) => m.LandingPage),
    title: 'Hand Betting Game',
  },
  {
    path: 'game',
    loadComponent: () => import('./pages/game.page').then((m) => m.GamePage),
    title: 'Playing — Hand Betting Game',
  },
  {
    path: 'summary',
    loadComponent: () => import('./pages/summary.page').then((m) => m.SummaryPage),
    title: 'Game Over — Hand Betting Game',
  },
  { path: '**', redirectTo: '' },
];
