import { ITrip } from "../../core/models/trip.models";
import { LocalStorageUtility } from "../../core/utility/localstorage.utility";
import { LocalStorageKeys } from "../constant/localstoragekeys.constant";
import { ETripMember } from "../entity/trip-member.entity";
import { ETrip } from "../entity/trip.entity";
import { EExpense } from "../entity/expense.entity";
import { GenericResponse } from "../response/generic.response";


export class TripController {
    static async getAllTrips(): Promise<ETrip[]> {
        return LocalStorageUtility.getItem(LocalStorageKeys.TRIPS) || [];
    }

    static async postTrip(trip: ITrip): Promise<GenericResponse<ETrip | null>> {
        try {
            const lastTripId: number = LocalStorageUtility.getLastTripId();
            const newTripId: number = lastTripId + 1;

            const newTrip: ETrip = {
                id: newTripId,
                name: trip.name,
                description: trip.description,
                startDate: trip.startDate,
                endDate: trip.endDate,
            };

            const trips: ETrip[] = await this.getAllTrips();
            trips.push(newTrip);

            LocalStorageUtility.setItem(LocalStorageKeys.TRIPS, trips);
            LocalStorageUtility.setItem(LocalStorageKeys.LASTTRIPID, newTripId);

            // save members for the trip
            const members = LocalStorageUtility.getItem<ETripMember[]>(LocalStorageKeys.MEMBERS) || [];
            const lastMemberId: number = LocalStorageUtility.getLastMemberId();
            let newMemberId = lastMemberId + 1;

            for (const memberName of trip.members) {
                const newMember: ETripMember = {
                    id: newMemberId++,
                    name: memberName,
                    tripId: newTripId,
                };
                members.push(newMember);
            }
            LocalStorageUtility.setItem(LocalStorageKeys.MEMBERS, members);
            LocalStorageUtility.setItem(LocalStorageKeys.LASTMEMBERID, newMemberId - 1);

            return {
                success: true,
                message: "Trip created successfully.",
                data: newTrip,
            };
        } catch (error) {
            console.error("Error posting trip:", error);
            return {
                success: false,
                message: error instanceof Error ? error.message : "Failed to create trip.",
                data: null,
            };
        }
    }

    static async postExpense(payload: Omit<EExpense, "id">): Promise<GenericResponse<EExpense | null>> {
        try {
            const lastExpenseId: number = LocalStorageUtility.getLastExpenseId();
            const newExpenseId: number = lastExpenseId + 1;

            const newExpense: EExpense = {
                id: newExpenseId,
                tripId: payload.tripId,
                description: payload.description,
                amount: payload.amount,
                paidBy: payload.paidBy,
                paidFor: payload.paidFor,
            };

            const expenses: EExpense[] = LocalStorageUtility.getItem<EExpense[]>(LocalStorageKeys.EXPENSES) || [];
            expenses.push(newExpense);

            LocalStorageUtility.setItem(LocalStorageKeys.EXPENSES, expenses);
            LocalStorageUtility.setItem(LocalStorageKeys.LASTEXPENSEID, newExpenseId);

            return {
                success: true,
                message: "Expense saved successfully.",
                data: newExpense,
            };
        } catch (error) {
            console.error("Error saving expense:", error);
            return {
                success: false,
                message: error instanceof Error ? error.message : "Failed to save expense.",
                data: null,
            };
        }
    }

    static async getMembersByTripId(tripId: number): Promise<GenericResponse<{ id: number; name: string }[]>> {
        try {
            const allMembers: ETripMember[] = LocalStorageUtility.getItem(LocalStorageKeys.MEMBERS) || [];
            const members = allMembers
                .filter((m) => m.tripId === tripId)
                .map((m) => ({ id: m.id, name: m.name }));

            return {
                success: true,
                message: "Members fetched successfully.",
                data: members,
            };
        } catch (error) {
            console.error("Error fetching members:", error);
            return {
                success: false,
                message: error instanceof Error ? error.message : "Failed to fetch members.",
                data: [],
            };
        }
    }

    static async getTripDetail(id: number): Promise<GenericResponse<{ trip: ETrip | null; members: ETripMember[] }>> {
        try {
            const trips: ETrip[] = await this.getAllTrips();
            const trip = trips.find((t) => t.id === id) || null;

            if (!trip) {
                return {
                    success: false,
                    message: "Trip not found.",
                    data: { trip: null, members: [] },
                };
            }

            const allMembers: ETripMember[] = LocalStorageUtility.getItem(LocalStorageKeys.MEMBERS) || [];
            const members = allMembers.filter((m) => m.tripId === id);

            return {
                success: true,
                message: "Trip details fetched successfully.",
                data: { trip, members },
            };
        } catch (error) {
            console.error("Error fetching trip detail:", error);
            return {
                success: false,
                message: error instanceof Error ? error.message : "Failed to fetch trip details.",
                data: { trip: null, members: [] },
            };
        }
    }
}
