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

    static async deleteExpense(expenseId: number): Promise<GenericResponse<EExpense[]>> {
        try {
            const allExpenses: EExpense[] = LocalStorageUtility.getItem<EExpense[]>(LocalStorageKeys.EXPENSES) || [];
            const index = allExpenses.findIndex((e) => e.id === expenseId);

            if (index === -1) {
                return {
                    success: false,
                    message: "Expense not found.",
                    data: [],
                };
            }

            allExpenses.splice(index, 1);
            LocalStorageUtility.setItem<EExpense[]>(LocalStorageKeys.EXPENSES, allExpenses);

            return {
                success: true,
                message: "Expense deleted successfully.",
                data: allExpenses,
            };
        } catch (error) {
            console.error("Error deleting expense:", error);
            return {
                success: false,
                message: error instanceof Error ? error.message : "Failed to delete expense.",
                data: [],
            };
        }
    }
}