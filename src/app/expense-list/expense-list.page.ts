import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { ExpenseController } from '../../backend/controller/expense.controller';
import { TripController } from '../../backend/controller/trip.controller';
import { EExpense } from '../../backend/entity/expense.entity';
import { GenericResponse } from '../../backend/response/generic.response';

@Component({
  selector: 'app-expense-list',
  templateUrl: './expense-list.page.html',
  styleUrls: ['./expense-list.page.scss'],
  imports: [IonBackButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule],
})
export class ExpenseListPage implements OnInit {
  expenses = signal<EExpense[]>([]);
  members = signal<{ id: number; name: string }[]>([]);

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    const tripId = Number(this.route.snapshot.queryParamMap.get('tripId'));
    if (tripId) {
      ExpenseController.getExpensesByTripId(tripId).then((res: GenericResponse<EExpense[]>) => {
        this.expenses.set(res.data);
      });
      TripController.getMembersByTripId(tripId).then((res: GenericResponse<{ id: number; name: string }[]>) => {
        this.members.set(res.data);
      });
    }
  }

  total(): number {
    return this.expenses().reduce((sum, e) => sum + e.amount, 0);
  }

  memberName(id: number): string {
    return this.members().find((m) => m.id === id)?.name ?? '-';
  }

  paidForNames(ids: number[]): string {
    if (!ids?.length) return '-';
    return ids.map((id) => this.memberName(id)).join(', ');
  }
}
