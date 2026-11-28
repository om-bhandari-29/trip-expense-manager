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

export interface EDebt {
  fromId: number;
  fromName: string;
  toId: number;
  toName: string;
  amount: number;
  description: string;
  expenseId: number;
}

export interface EDebtGroup {
  fromName: string;
  totalOwed: number;
  debts: EDebt[];
}

export interface ESettlement {
  fromName: string;
  toName: string;
  amount: number;
}

export interface EPairwise {
  fromName: string;
  toName: string;
  amount: number;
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

  debts = signal<EDebt[]>([]);

  groupedDebts = signal<EDebtGroup[]>([]);

  settlements = signal<ESettlement[]>([]);

  pairwiseSettlements = signal<ESettlement[]>([]);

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

    const memberMap = new Map<number, string>();
    this.members().forEach((m) => memberMap.set(m.id, m.name));

    const debtList: EDebt[] = [];
    for (const e of this.expenses()) {
      const perPerson = e.amount / e.paidFor.length;
      for (const id of e.paidFor) {
        if (id === e.paidBy) continue;
        debtList.push({
          fromId: id,
          fromName: memberMap.get(id) ?? String(id),
          toId: e.paidBy,
          toName: memberMap.get(e.paidBy) ?? String(e.paidBy),
          amount: Number(perPerson.toFixed(2)),
          description: e.description,
          expenseId: e.id,
        });
      }
    }

    this.debts.set(debtList);

    const groupedMap = new Map<number, EDebtGroup>();
    for (const d of debtList) {
      if (!groupedMap.has(d.fromId)) {
        groupedMap.set(d.fromId, { fromName: d.fromName, totalOwed: 0, debts: [] });
      }
      const g = groupedMap.get(d.fromId)!;
      g.debts.push(d);
      g.totalOwed = Number((g.totalOwed + d.amount).toFixed(2));
    }
    this.groupedDebts.set(Array.from(groupedMap.values()));

    const creditors = summary.filter((s) => s.dueRefund > 0).map((s) => ({ name: s.person, balance: s.dueRefund }));
    const debtors = summary.filter((s) => s.dueRefund < 0).map((s) => ({ name: s.person, balance: Math.abs(s.dueRefund) }));

    const settlementList: ESettlement[] = [];
    let ci = 0;
    let di = 0;
    while (ci < creditors.length && di < debtors.length) {
      const pay = Math.min(creditors[ci].balance, debtors[di].balance);
      if (pay > 0) {
        settlementList.push({
          fromName: debtors[di].name,
          toName: creditors[ci].name,
          amount: Number(pay.toFixed(2)),
        });
      }
      creditors[ci].balance = Number((creditors[ci].balance - pay).toFixed(2));
      debtors[di].balance = Number((debtors[di].balance - pay).toFixed(2));
      if (creditors[ci].balance <= 0) ci++;
      if (debtors[di].balance <= 0) di++;
    }

    this.settlements.set(settlementList);

    const pairMap = new Map<string, number>();
    for (const d of debtList) {
      const key = `${d.fromId}-${d.toId}`;
      const revKey = `${d.toId}-${d.fromId}`;
      if (pairMap.has(revKey)) {
        const rev = pairMap.get(revKey)!;
        if (d.amount >= rev) {
          pairMap.set(key, Number((d.amount - rev).toFixed(2)));
          pairMap.delete(revKey);
        } else {
          pairMap.set(revKey, Number((rev - d.amount).toFixed(2)));
        }
      } else {
        pairMap.set(key, Number((Number(pairMap.get(key) || 0) + d.amount).toFixed(2)));
      }
    }

    const pairwiseList: ESettlement[] = [];
    for (const [key, amount] of pairMap.entries()) {
      if (amount > 0) {
        const [fromId, toId] = key.split('-').map(Number);
        const fromName = memberMap.get(fromId) ?? String(fromId);
        const toName = memberMap.get(toId) ?? String(toId);
        pairwiseList.push({ fromName, toName, amount });
      }
    }
    this.pairwiseSettlements.set(pairwiseList);
  }
}
