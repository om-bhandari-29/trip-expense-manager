import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import type { OnInit, WritableSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonFab, IonFabButton, IonHeader, IonItem, IonLabel, IonList, IonNote, IonTitle, IonToolbar } from '@ionic/angular';
import { ITrip } from '../../core/models/trip.models';
import { TripController } from '../../backend/controller/trip.controller';
import { ETrip } from '../../backend/entity/trip.entity';

@Component({
  selector: 'app-trip',
  templateUrl: 'trip.page.html',
  imports: [DatePipe, RouterLink, IonContent, IonFab, IonFabButton, IonHeader, IonItem, IonLabel, IonList, IonNote, IonTitle, IonToolbar],
})
export class TripPage implements OnInit {

  public trips: WritableSignal<ETrip[]> = signal([]);
  public isLoading: any = signal(true);

  ngOnInit() {
    TripController.getAllTrips().then((trips) => {
      this.trips.set(trips);
      this.isLoading.set(false);
    });
  }
}
