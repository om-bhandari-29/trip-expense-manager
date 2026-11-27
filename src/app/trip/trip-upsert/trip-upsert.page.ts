import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import type { AfterViewInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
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
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, calendarOutline, closeOutline, trashOutline } from 'ionicons/icons';
import { TripController } from '../../../backend/controller/trip.controller';
import { ITrip } from '../../../core/models/trip.models';
import { GenericResponse } from '../../../backend/response/generic.response';
import { ETrip } from '../../../backend/entity/trip.entity';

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
  isPersonModalOpen = false;

  readonly members = signal<string[]>([]);
  readonly membersTouched = signal(false);
  readonly personNameControl = new FormControl('', { nonNullable: true, validators: [Validators.required] });

  readonly tripForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(80)],
    }),
    startDate: new FormControl<string | null>(new Date().toISOString()),
    endDate: new FormControl<string | null>(null),
  });

  constructor(private navCtrl: NavController) {
    addIcons({ addOutline, calendarOutline, closeOutline, trashOutline });

    this.tripForm.controls.startDate.valueChanges.pipe(takeUntilDestroyed()).subscribe((startDate) => {
      const endDate = this.tripForm.controls.endDate.value;
      if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
        this.tripForm.controls.endDate.setValue(null);
      }
    });
  }

  ngAfterViewInit(): void {
    this.isViewReady = true;
    this.cdr.detectChanges();
  }

  openPersonModal(): void {
    this.personNameControl.reset();
    this.isPersonModalOpen = true;
  }

  closePersonModal(): void {
    this.isPersonModalOpen = false;
  }

  confirmAddPerson(): void {
    const name = this.personNameControl.value.trim();
    if (!name) return;
    this.members.update((list) => [...list, name]);
    this.closePersonModal();
  }

  removePerson(index: number): void {
    this.members.update((list) => list.filter((_, i) => i !== index));
    this.membersTouched.set(true);
  }

  public submitTripForm(): void {
    if (this.tripForm.invalid) {
      this.tripForm.markAllAsTouched();
      return;
    }

    if (this.members().length < 2) {
      this.membersTouched.set(true);
      return;
    }

    console.log('Trip Form Submitted:', this.tripForm.value);
    console.log('Members:', this.members());

    const tripData: ITrip = {
      name: this.tripForm.controls.name.value || '',
      startDate: this.tripForm.controls.startDate.value || '',
      endDate: this.tripForm.controls.endDate.value || '',
      description: '',
      members: this.members() || [],
    };

    TripController.postTrip(tripData).then((res: GenericResponse<ETrip | null>) => {
      if (res.success) {
        console.log('Trip saved successfully!');
        this.navCtrl.pop();
      } else {
        console.error('Failed to save trip:', res.message);
      }
    });
  }
}
