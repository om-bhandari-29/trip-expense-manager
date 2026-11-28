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

export interface ESummary {
  person: string;
  spent: number;
  shareBy: number;
  dueRefund: number;
}

@Component({
  selector: 'app-expense-summary',
  templateUrl: './expense-summary.page.html',
  styleUrls: ['./expense-summary.page.scss'],
  imports: [IonBackButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule],
})
export class ExpenseSummaryPage implements OnInit {
  expenses = signal<EExpense[]>([]);

  members = signal<{ id: number; name: string }[]>([]);

  tripName = signal<string>('Trip');

  tripDate = signal<string>('');

  summary = signal<ESummary[]>([]);

  totalSpent = signal<number>(0);

  totalToSettle = signal<number>(0);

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
        if (res.success) {
          this.expenses.update(() => [...res.data]);
          this.buildSummary();

          console.log('Expenses:', this.expenses());
        }
      });
      TripController.getMembersByTripId(tripId).then((res: GenericResponse<{ id: number; name: string }[]>) => {
        if (res.success) {
          this.members.set(res.data);
          this.buildSummary();
        }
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

  private buildSummary() {
    if (!this.expenses().length || !this.members().length) {
      return;
    }

    const spentMap = new Map<number, number>();
    const shareMap = new Map<number, number>();

    this.members().forEach((m) => {
      spentMap.set(m.id, 0);
      shareMap.set(m.id, 0);
    });

    for (const e of this.expenses()) {
      if (spentMap.has(e.paidBy)) {
        spentMap.set(e.paidBy, (spentMap.get(e.paidBy) || 0) + e.amount);
      }
      const perPerson = e.amount / e.paidFor.length;
      for (const id of e.paidFor) {
        if (shareMap.has(id)) {
          shareMap.set(id, (shareMap.get(id) || 0) + perPerson);
        }
      }
    }

    const summary: ESummary[] = this.members().map((m) => {
      const spent = spentMap.get(m.id) || 0;
      const shareBy = shareMap.get(m.id) || 0;
      return {
        person: m.name,
        spent,
        shareBy,
        dueRefund: Number((spent - shareBy).toFixed(2)),
      };
    });

    this.summary.set(summary);
    this.totalSpent.set(this.expenses().reduce((sum, e) => sum + e.amount, 0));
    this.totalToSettle.set(summary.reduce((sum, s) => sum + Math.max(s.dueRefund, 0), 0));
  }
}
