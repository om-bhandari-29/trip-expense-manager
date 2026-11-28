import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { ExpenseController } from '../../backend/controller/expense.controller';
import { TripController } from '../../backend/controller/trip.controller';
import { GenericResponse } from '../../backend/response/generic.response';
import { EExpense } from '../../backend/entity/expense.entity';
import { ETrip } from '../../backend/entity/trip.entity';

@Component({
  selector: 'app-expense-summary',
  templateUrl: './expense-summary.page.html',
  styleUrls: ['./expense-summary.page.scss'],
  imports: [IonBackButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule],
})
export class ExpenseSummaryPage implements OnInit {
  expenses = signal<EExpense[]>([]);

  tripName = signal<string>('Trip');

  tripDate = signal<string>('');

  summary = signal<{ person: string; spent: number; shareBy: number; dueRefund: number }[]>([
    { person: 'Alice', spent: 1200, shareBy: 800, dueRefund: 400 },
    { person: 'Bob', spent: 500, shareBy: 700, dueRefund: -200 },
    { person: 'Charlie', spent: 900, shareBy: 750, dueRefund: 150 },
    { person: 'Diana', spent: 300, shareBy: 650, dueRefund: -350 },
  ]);

  constructor(private route: ActivatedRoute) {}

  private formatDate(value: string): string {
    const d = new Date(value);
    const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
    return `${d.getDate()}-${months[d.getMonth()]}-${d.getFullYear()}`;
  }

  ngOnInit() {
    const tripId = Number(this.route.snapshot.queryParamMap.get('tripId'));
    if (tripId) {
      ExpenseController.getExpensesByTripId(tripId).then((res: GenericResponse<EExpense[]>) => {
        this.expenses.set(res.data);
      });
      TripController.getAllTrips().then((trips: ETrip[]) => {
        const trip = trips.find((t) => t.id === tripId);
        if (trip) {
          this.tripName.set(trip.name);
          this.tripDate.set(`${this.formatDate(trip.startDate)} – ${this.formatDate(trip.endDate)}`);
        }
      });
    }
  }
}
