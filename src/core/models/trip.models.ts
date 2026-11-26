export interface Trip {
  id: string;
  name: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
  startDate?: string;
  endDate?: string;
}

export interface Member {
  id: string;
  tripId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export type SplitType = 'equal' | 'exact' | 'percentage' | 'shares';

export interface ExpenseSplit {
  memberId: string;
  amountMinor?: number;
  percentage?: number;
  shares?: number;
}

export interface Expense {
  id: string;
  tripId: string;
  description: string;
  /** Amount in the smallest currency unit (for example, paise). */
  amountMinor: number;
  paidByMemberId: string;
  date: string;
  category?: string;
  splitType: SplitType;
  splits: ExpenseSplit[];
  createdAt: string;
  updatedAt: string;
}

export interface Settlement {
  id: string;
  tripId: string;
  fromMemberId: string;
  toMemberId: string;
  amountMinor: number;
  date: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export type NewTrip = Pick<Trip, 'name' | 'currency' | 'startDate' | 'endDate'>;
export type NewMember = Pick<Member, 'tripId' | 'name'>;
export type NewExpense = Pick<Expense, 'tripId' | 'description' | 'amountMinor' | 'paidByMemberId' | 'date' | 'category' | 'splitType' | 'splits'>;
export type NewSettlement = Pick<Settlement, 'tripId' | 'fromMemberId' | 'toMemberId' | 'amountMinor' | 'date' | 'note'>;
