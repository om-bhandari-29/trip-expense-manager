import type { Routes } from '@angular/router';

import { TripUpsertPage } from './trip/trip-upsert/trip-upsert.page';

export const routes: Routes = [
  {
    path: 'trip',
    children: [
      {
        path: 'upsert',
        component: TripUpsertPage,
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
];
