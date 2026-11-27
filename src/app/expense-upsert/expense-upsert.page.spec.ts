import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpenseUpsertPage } from './expense-upsert.page';

describe('ExpenseUpsertPage', () => {
  let component: ExpenseUpsertPage;
  let fixture: ComponentFixture<ExpenseUpsertPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ExpenseUpsertPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
