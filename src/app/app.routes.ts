import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'trip',
    children: [
      {
        path: 'upsert',
        loadComponent: () => import('./trip/trip-upsert/trip-upsert.page').then((m) => m.TripUpsertPage),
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
