import { CommonModule } from '@angular/common';
import { DatePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonContent, IonFab, IonFabButton, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { ETrip } from '../../../backend/entity/trip.entity';
import { ETripMember } from '../../../backend/entity/trip-member.entity';
import { TripController } from '../../../backend/controller/trip.controller';
import { GenericResponse } from '../../../backend/response/generic.response';

@Component({
  selector: 'app-trip-detail',
  templateUrl: './trip-detail.page.html',
  styleUrls: ['./trip-detail.page.scss'],
  imports: [DatePipe, IonBackButton, IonContent, IonFab, IonFabButton, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule],
})
export class TripDetailPage implements OnInit {
  trip = signal<ETrip | null>(null);
  members = signal<ETripMember[]>([]);

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.queryParamMap.get('id'));
    if (id) {
      TripController.getTripDetail(id).then((res: GenericResponse<{ trip: ETrip | null; members: ETripMember[] }>) => {
        this.trip.set(res.data.trip);
        this.members.set(res.data.members);
      });
    }
  }

  avatarColor(name: string): string {
    const colors = ['#245F73', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#0891b2'];
    return colors[name.charCodeAt(0) % colors.length];
  }
}
