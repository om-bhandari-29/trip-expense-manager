import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpenseSummaryPage } from './expense-summary.page';

describe('ExpenseSummaryPage', () => {
  let component: ExpenseSummaryPage;
  let fixture: ComponentFixture<ExpenseSummaryPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ExpenseSummaryPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
