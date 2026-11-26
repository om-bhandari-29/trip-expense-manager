import { TestBed } from '@angular/core/testing';
import { Storage } from '@ionic/storage-angular';

import { Db } from './db';

class MemoryStorage {
  private readonly values = new Map<string, unknown>();

  async create(): Promise<this> { return this; }
  async get(key: string): Promise<unknown> { return this.values.get(key) ?? null; }
  async set(key: string, value: unknown): Promise<void> { this.values.set(key, value); }
  async remove(key: string): Promise<void> { this.values.delete(key); }
}

describe('Db', () => {
  let db: Db;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [Db, { provide: Storage, useClass: MemoryStorage }],
    });
    db = TestBed.inject(Db);
  });

  it('persists related records and deletes them with their trip', async () => {
    const trip = await db.createTrip({ name: 'Goa', currency: 'INR' });
    const member = await db.createMember({ tripId: trip.id, name: 'Asha' });
    const expense = await db.createExpense({
      tripId: trip.id,
      description: 'Hotel',
      amountMinor: 125_00,
      paidByMemberId: member.id,
      date: '2026-11-26',
      splitType: 'equal',
      splits: [{ memberId: member.id }],
    });

    await expect(db.listTrips()).resolves.toEqual([trip]);
    await expect(db.listMembers(trip.id)).resolves.toEqual([member]);
    await expect(db.listExpenses(trip.id)).resolves.toEqual([expense]);

    await db.deleteTrip(trip.id);

    await expect(db.listTrips()).resolves.toEqual([]);
    await expect(db.listMembers(trip.id)).resolves.toEqual([]);
    await expect(db.listExpenses(trip.id)).resolves.toEqual([]);
  });

  it('rejects non-integer money values', async () => {
    const trip = await db.createTrip({ name: 'Goa', currency: 'INR' });
    const member = await db.createMember({ tripId: trip.id, name: 'Asha' });

    await expect(
      db.createExpense({
        tripId: trip.id,
        description: 'Taxi',
        amountMinor: 99.5,
        paidByMemberId: member.id,
        date: '2026-11-26',
        splitType: 'equal',
        splits: [{ memberId: member.id }],
      }),
    ).rejects.toThrow('Amounts must be positive integers');
  });
});
