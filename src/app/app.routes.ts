import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'trip',
    loadComponent: () => import('./trip/trip.page').then((m) => m.TripPage),
  },
  {
    path: '',
    redirectTo: 'trip',
    pathMatch: 'full',
  },
];
