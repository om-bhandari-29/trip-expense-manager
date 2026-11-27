import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import type { OnInit, WritableSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonTitle,
  IonToolbar,
  NavController,
  ViewWillEnter,
} from '@ionic/angular';
import { ITrip } from '../../core/models/trip.models';
import { TripController } from '../../backend/controller/trip.controller';
import { ETrip } from '../../backend/entity/trip.entity';

@Component({
  selector: 'app-trip',
  templateUrl: 'trip.page.html',
  imports: [DatePipe, IonContent, IonFab, IonFabButton, IonHeader, IonTitle, IonToolbar],
})
export class TripPage implements ViewWillEnter {
  public trips: WritableSignal<ETrip[]> = signal([]);
  public isLoading: any = signal(true);

  constructor(private navCtrl: NavController) {}

  ionViewWillEnter(): void {
    TripController.getAllTrips().then((trips) => {
      this.trips.set(trips);
      this.isLoading.set(false);
    });
  }

  public navigateToTripUpsert() {
    this.navCtrl.navigateForward('/trip/upsert', { animated: true, animationDirection: 'forward' });
  }

  public navigateToTripDetail(id: number): void {
    this.navCtrl.navigateForward(['/trip/detail'], {
      queryParams: { id },
      animated: true,
      animationDirection: 'forward',
    });
  }
}
