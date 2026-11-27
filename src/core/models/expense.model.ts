export type ExpenseSplitType =
    | 'ALL'
    | 'CUSTOM'
    | 'EXACT'
    | 'PERCENTAGE';

export interface IExpense {
    id: number;
    tripId: number;
    title: string;
    description?: string;
    amount: number;
    paidBy: number;
    date: string;
    splitType: ExpenseSplitType;
    splits: IExpenseSplit[];
}

export interface IExpenseSplit {
    memberId: number;
    amount: number;
}