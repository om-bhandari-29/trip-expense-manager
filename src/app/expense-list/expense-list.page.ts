import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { addIcons } from 'ionicons';
import { trashOutline } from 'ionicons/icons';
import { IonBackButton, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular';
import { ExpenseController } from '../../backend/controller/expense.controller';
import { TripController } from '../../backend/controller/trip.controller';
import { EExpense } from '../../backend/entity/expense.entity';
import { GenericResponse } from '../../backend/response/generic.response';

addIcons({ trashOutline });

@Component({
  selector: 'app-expense-list',
  templateUrl: './expense-list.page.html',
  styleUrls: ['./expense-list.page.scss'],
  imports: [IonBackButton, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar, CommonModule],
})
export class ExpenseListPage implements OnInit {
  expenses = signal<EExpense[]>([]);
  members = signal<{ id: number; name: string }[]>([]);
  selectedMemberId = signal<number | null>(null);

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

  filteredExpenses(): EExpense[] {
    const id = this.selectedMemberId();
    if (id === null) return this.expenses();
    return this.expenses().filter((e) => e.paidBy === id);
  }

  filteredTotal(): number {
    return this.filteredExpenses().reduce((sum, e) => sum + e.amount, 0);
  }

  onMemberChange(event: Event) {
    const val = (event.target as HTMLSelectElement).value;
    this.selectedMemberId.set(val === '' ? null : Number(val));
  }

  memberName(id: number): string {
    return this.members().find((m) => m.id === id)?.name ?? '-';
  }

  paidForNames(ids: number[]): string {
    if (!ids?.length) return '-';
    return ids.map((id) => this.memberName(id)).join(', ');
  }

  async deleteExpense(expenseId: number) {
    if (!window.confirm('Are you sure you want to delete this expense?')) {
      return;
    }
    const res = await ExpenseController.deleteExpense(expenseId);
    if (res.success) {
      this.expenses.set(res.data);
    } else {
      alert(res.message);
    }
  }
}
