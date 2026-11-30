import { DatePipe, CurrencyPipe } from '@angular/common';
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
import { ExpenseController } from '../../backend/controller/expense.controller';
import { ETrip } from '../../backend/entity/trip.entity';
import { EExpense } from '../../backend/entity/expense.entity';
import { GenericResponse } from '../../backend/response/generic.response';

@Component({
  selector: 'app-trip',
  templateUrl: 'trip.page.html',
  imports: [DatePipe, CurrencyPipe, IonContent, IonFab, IonFabButton, IonHeader, IonTitle, IonToolbar],
})
export class TripPage implements ViewWillEnter {
  public trips: WritableSignal<ETrip[]> = signal([]);
  public tripTotals: WritableSignal<Record<number, number>> = signal({});
  public isLoading: any = signal(true);

  constructor(private navCtrl: NavController) {}

  ionViewWillEnter(): void {
    TripController.getAllTrips().then((trips) => {
      this.trips.set(trips);

      const totals: Record<number, number> = {};
      let pending = trips.length;
      if (pending === 0) {
        this.tripTotals.set({});
        this.isLoading.set(false);
        return;
      }
      trips.forEach((trip) => {
        ExpenseController.getExpensesByTripId(trip.id).then((res: GenericResponse<EExpense[]>) => {
          totals[trip.id] = res.data.reduce((sum, e) => sum + e.amount, 0);
          pending--;
          if (pending === 0) {
            this.tripTotals.set(totals);
            this.isLoading.set(false);
          }
        });
      });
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
