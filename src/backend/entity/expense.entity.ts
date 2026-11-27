export interface EExpense {
    id: number;
    tripId: number;
    description: string;
    amount: number;
    paidBy: number;
    paidFor: number[];
}