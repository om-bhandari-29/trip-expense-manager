import { ChangeDetectorRef, Component, inject } from '@angular/core';
import type { AfterViewInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonDatetime, IonDatetimeButton, IonHeader, IonIcon, IonInput, IonLabel, IonModal, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarOutline } from 'ionicons/icons';

@Component({
  selector: 'app-trip-upsert',
  templateUrl: './trip-upsert.page.html',
  styleUrl: './trip-upsert.page.scss',
  imports: [
    IonBackButton,
    IonButtons,
    IonButton,
    IonContent,
    IonDatetime,
    IonDatetimeButton,
    IonHeader,
    IonIcon,
    IonInput,
    IonLabel,
    IonModal,
    IonTitle,
    IonToolbar,
    ReactiveFormsModule,
  ],
})
export class TripUpsertPage implements AfterViewInit {
  private readonly cdr = inject(ChangeDetectorRef);

  isViewReady = false;

  readonly tripForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    startDate: new FormControl<string | null>(new Date().toISOString()),
    endDate: new FormControl<string | null>(null),
  });

  constructor() {
    addIcons({ calendarOutline });
  }

  ngAfterViewInit(): void {
    this.isViewReady = true;
    this.cdr.detectChanges();
  }
}
