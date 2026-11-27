import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { TripUpsertPage } from './trip-upsert.page';

describe('TripUpsertPage', () => {
  let component: TripUpsertPage;
  let fixture: ComponentFixture<TripUpsertPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TripUpsertPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
