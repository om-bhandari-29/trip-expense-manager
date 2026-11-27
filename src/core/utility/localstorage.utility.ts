import { LocalStorageKeys } from "../../backend/constant/localstoragekeys.constant";

export class LocalStorageUtility {
    static getItem<T>(key: string): T | null {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) as T : null;
    }

    static setItem<T>(key: string, value: T): void {
        localStorage.setItem(key, JSON.stringify(value));
    }

    static getLastTripId(): number {
        var lastTripId = this.getItem<number>(LocalStorageKeys.LASTTRIPID) || 0;
        lastTripId = Number(lastTripId);
        return isNaN(lastTripId) ? 0 : lastTripId;
    }

    static getLastMemberId(): number {
        var lastMemberId = this.getItem<number>(LocalStorageKeys.LASTMEMBERID) || 0;
        lastMemberId = Number(lastMemberId);
        return isNaN(lastMemberId) ? 0 : lastMemberId;
    }

    static getLastExpenseId(): number {
        var lastExpenseId = this.getItem<number>(LocalStorageKeys.LASTEXPENSEID) || 0;
        lastExpenseId = Number(lastExpenseId);
        return isNaN(lastExpenseId) ? 0 : lastExpenseId;
    }
}
