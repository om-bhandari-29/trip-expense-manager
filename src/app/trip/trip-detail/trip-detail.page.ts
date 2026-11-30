import { CommonModule } from '@angular/common';
import { DatePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { ETrip } from '../../../backend/entity/trip.entity';
import { ETripMember } from '../../../backend/entity/trip-member.entity';
import { EExpense } from '../../../backend/entity/expense.entity';
import { TripController } from '../../../backend/controller/trip.controller';
import { ExpenseController } from '../../../backend/controller/expense.controller';
import { GenericResponse } from '../../../backend/response/generic.response';

@Component({
  selector: 'app-trip-detail',
  templateUrl: './trip-detail.page.html',
  styleUrls: ['./trip-detail.page.scss'],
  imports: [
    DatePipe,
    IonBackButton,
    IonButton,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
  ],
})
export class TripDetailPage implements OnInit {
  trip = signal<ETrip | null>(null);
  members = signal<ETripMember[]>([]);
  expenses = signal<EExpense[]>([]);
  public totalExpenses = signal<number>(0);

  constructor(
    private route: ActivatedRoute,
    private navCtrl: NavController,
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.queryParamMap.get('id'));
    if (id) {
      TripController.getTripDetail(id).then((res: GenericResponse<{ trip: ETrip | null; members: ETripMember[] }>) => {
        this.trip.set(res.data.trip);
        this.members.set(res.data.members);
        ExpenseController.getExpensesByTripId(id).then((expenseRes: GenericResponse<EExpense[]>) => {
          this.expenses.set(expenseRes.data);
          this.totalExpenses.set(
            expenseRes.data.reduce((sum, e) => sum + e.amount, 0)
          );
        });
      });
    }
  }

  avatarColor(index: number): string {
    const colors = ['#93c5fd', '#c4b5fd', '#f9a8d4', '#fdba74', '#86efac', '#67e8f9'];
    return colors[index % colors.length];
  }

  memberPaidAmount(memberId: number): number {
    return this.expenses()
      .filter((e) => e.paidBy === memberId)
      .reduce((sum, e) => sum + e.amount, 0);
  }

  addExpense() {
    this.navCtrl.navigateForward('/expense-upsert', { queryParams: { tripId: this.trip()?.id } });
  }

  viewExpenseList() {
    this.navCtrl.navigateForward('/expense-list', { queryParams: { tripId: this.trip()?.id } });
  }

  viewExpenseSummary() {
    this.navCtrl.navigateForward('/expense-summary', { queryParams: { tripId: this.trip()?.id } });
  }
}
