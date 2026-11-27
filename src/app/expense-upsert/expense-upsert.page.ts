import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { TripController } from '../../backend/controller/trip.controller';
import { GenericResponse } from '../../backend/response/generic.response';
import { EExpense } from '../../backend/entity/expense.entity';

@Component({
  selector: 'app-expense-upsert',
  templateUrl: './expense-upsert.page.html',
  styleUrls: ['./expense-upsert.page.scss'],
  imports: [
    IonBackButton,
    IonButton,
    IonContent,
    IonHeader,
    IonInput,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
    CommonModule,
    ReactiveFormsModule,
  ],
})
export class ExpenseUpsertPage implements OnInit {
  members = signal<{ id: number; name: string }[]>([]);
  private tripId: number | null = null;

  readonly expenseForm = new FormGroup({
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
    amount: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0.01)],
    }),
    paidBy: new FormControl<number | null>(null, {
      validators: [Validators.required],
    }),
    paidFor: new FormControl<number[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  constructor(private route: ActivatedRoute, private navCtrl: NavController) {}

  ngOnInit() {
    const tripId = Number(this.route.snapshot.queryParamMap.get('tripId'));
    if (tripId) {
      this.tripId = tripId;
      TripController.getMembersByTripId(tripId).then((res: GenericResponse<{ id: number; name: string }[]>) => {
        this.members.set(res.data);
      });
    }
  }

  submitExpense(): void {
    if (this.expenseForm.invalid) {
      this.expenseForm.markAllAsTouched();
      return;
    }
    if (!this.tripId) return;

    const value = this.expenseForm.value;
    TripController.postExpense({
      tripId: this.tripId,
      description: value.description ?? '',
      amount: value.amount ?? 0,
      paidBy: value.paidBy ?? 0,
      paidFor: value.paidFor ?? [],
    }).then((res: GenericResponse<EExpense | null>) => {
      if (res.success) {
        this.navCtrl.pop();
      } else {
        console.error('Failed to save expense:', res.message);
      }
    });
  }
}