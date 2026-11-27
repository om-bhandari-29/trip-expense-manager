import { LocalStorageUtility } from "../../core/utility/localstorage.utility";
import { LocalStorageKeys } from "../constant/localstoragekeys.constant";
import { EExpense } from "../entity/expense.entity";
import { GenericResponse } from "../response/generic.response";

export class ExpenseController {
    static async getExpensesByTripId(tripId: number): Promise<GenericResponse<EExpense[]>> {
        try {
            const allExpenses: EExpense[] = LocalStorageUtility.getItem<EExpense[]>(LocalStorageKeys.EXPENSES) || [];
            const expenses = allExpenses.filter((e) => e.tripId === tripId);

            return {
                success: true,
                message: "Expenses fetched successfully.",
                data: expenses,
            };
        } catch (error) {
            console.error("Error fetching expenses:", error);
            return {
                success: false,
                message: error instanceof Error ? error.message : "Failed to fetch expenses.",
                data: [],
            };
        }
    }
}