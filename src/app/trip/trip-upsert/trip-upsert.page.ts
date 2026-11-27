import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import type { AfterViewInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonDatetime, IonDatetimeButton, IonHeader, IonIcon, IonInput, IonLabel, IonModal, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, calendarOutline, closeOutline, trashOutline } from 'ionicons/icons';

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
  readonly personNameControl = new FormControl('', { nonNullable: true, validators: [Validators.required] });

  readonly tripForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    startDate: new FormControl<string | null>(new Date().toISOString()),
    endDate: new FormControl<string | null>(null),
  });

  constructor() {
    addIcons({ addOutline, calendarOutline, closeOutline, trashOutline });

    this.tripForm.controls.startDate.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((startDate) => {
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
  }
}
