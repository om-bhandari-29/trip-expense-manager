import type { Routes } from '@angular/router';

import { TripUpsertPage } from './trip/trip-upsert/trip-upsert.page';
import { TripDetailPage } from './trip/trip-detail/trip-detail.page';

export const routes: Routes = [
  {
    path: 'trip',
    children: [
      {
        path: 'upsert',
        component: TripUpsertPage,
      },
      {
        path: 'detail',
        component: TripDetailPage,
      },
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./trip/trip.page').then((m) => m.TripPage),
      },
    ],
  },
  {
    path: '',
    redirectTo: 'trip',
    pathMatch: 'full',
  },
  {
    path: 'expense-upsert',
    loadComponent: () => import('./expense-upsert/expense-upsert.page').then((m) => m.ExpenseUpsertPage),
  },
  {
    path: 'expense-list',
    loadComponent: () => import('./expense-list/expense-list.page').then((m) => m.ExpenseListPage),
  },
  {
    path: 'expense-summary',
    loadComponent: () => import('./expense-list/expense-list.page').then((m) => m.ExpenseListPage),
  },
  {
    path: 'expense-summary',
    loadComponent: () => import('./expense-summary/expense-summary.page').then((m) => m.ExpenseSummaryPage),
  },
];
