import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import type { OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonFab, IonFabButton, IonHeader, IonItem, IonLabel, IonList, IonNote, IonTitle, IonToolbar } from '@ionic/angular';

import type { Trip } from '../../core/models/trip.models';
import { Db } from '../../core/services/db';

@Component({
  selector: 'app-trip',
  templateUrl: 'trip.page.html',
  imports: [DatePipe, RouterLink, IonContent, IonFab, IonFabButton, IonHeader, IonItem, IonLabel, IonList, IonNote, IonTitle, IonToolbar],
})
export class TripPage implements OnInit {
  private readonly db = inject(Db);

  readonly trips = signal<Trip[]>([]);
  readonly isLoading = signal(true);

  async ngOnInit(): Promise<void> {
    try {
      this.trips.set(await this.db.listTrips());
    } finally {
      this.isLoading.set(false);
    }
  }
}
