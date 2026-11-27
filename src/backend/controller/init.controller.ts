import { LocalStorageUtility } from "../../core/utility/localstorage.utility";
import { LocalStorageKeys } from "../constant/localstoragekeys.constant";

export const initLocalStorage = () => {
    try {
        const trips = LocalStorageUtility.getItem(LocalStorageKeys.TRIPS);
        const members = LocalStorageUtility.getItem(LocalStorageKeys.MEMBERS);
        const expenses = LocalStorageUtility.getItem(LocalStorageKeys.EXPENSES);

        const lastTripId = LocalStorageUtility.getItem(LocalStorageKeys.LASTTRIPID);
        const lastMemberId = LocalStorageUtility.getItem(LocalStorageKeys.LASTMEMBERID);
        const lastExpenseId = LocalStorageUtility.getItem(LocalStorageKeys.LASTEXPENSEID);


        if (!trips) {
            LocalStorageUtility.setItem(LocalStorageKeys.TRIPS, []);
        }
        if (!members) {
            LocalStorageUtility.setItem(LocalStorageKeys.MEMBERS, []);
        }
        if (!expenses) {
            LocalStorageUtility.setItem(LocalStorageKeys.EXPENSES, []);
        }

        if (!lastTripId) {
            LocalStorageUtility.setItem(LocalStorageKeys.LASTTRIPID, JSON.stringify(0));
        }
        if (!lastMemberId) {
            LocalStorageUtility.setItem(LocalStorageKeys.LASTMEMBERID, JSON.stringify(0));
        }
        if (!lastExpenseId) {
            LocalStorageUtility.setItem(LocalStorageKeys.LASTEXPENSEID, JSON.stringify(0));
        }
    } catch (error) {
        console.error('Error initializing local storage:', error);
    }
}