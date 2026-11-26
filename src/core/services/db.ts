import { Injectable, inject } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

import type { Expense, Member, NewExpense, NewMember, NewSettlement, NewTrip, Settlement, Trip } from '../models/trip.models';

type Entity = Trip | Member | Expense | Settlement;
type EntityType = 'trip' | 'member' | 'expense' | 'settlement';
type RelatedType = Exclude<EntityType, 'trip'>;
type RelatedIndex = Record<string, string[]>;

const INDEX_KEY = 'tem:index:v1';

interface DatabaseIndex {
  trips: string[];
  members: RelatedIndex;
  expenses: RelatedIndex;
  settlements: RelatedIndex;
}

@Injectable({ providedIn: 'root' })
export class Db {
  private readonly storage = inject(Storage);
  private initialized?: Promise<void>;

  initialize(): Promise<void> {
    this.initialized ??= this.storage.create().then(async () => {
      if (!(await this.storage.get(INDEX_KEY))) await this.storage.set(INDEX_KEY, this.emptyIndex());
    });
    return this.initialized;
  }

  async listTrips(): Promise<Trip[]> {
    const index = await this.getIndex();
    return this.getMany<Trip>(index.trips.map((id) => this.key('trip', id)));
  }

  async getTrip(id: string): Promise<Trip | null> {
    return this.get<Trip>('trip', id);
  }

  async createTrip(input: NewTrip): Promise<Trip> {
    const trip = this.withMetadata<Trip>(input);
    const index = await this.getIndex();
    index.trips.push(trip.id);
    await this.storage.set(this.key('trip', trip.id), trip);
    await this.saveIndex(index);
    return trip;
  }

  async updateTrip(id: string, changes: Partial<NewTrip>): Promise<Trip> {
    return this.update<Trip>('trip', id, changes);
  }

  async deleteTrip(id: string): Promise<void> {
    const index = await this.getIndex();
    await Promise.all([
      this.storage.remove(this.key('trip', id)),
      ...this.removeEntities('member', index.members[id] ?? []),
      ...this.removeEntities('expense', index.expenses[id] ?? []),
      ...this.removeEntities('settlement', index.settlements[id] ?? []),
    ]);
    index.trips = index.trips.filter((tripId) => tripId !== id);
    delete index.members[id];
    delete index.expenses[id];
    delete index.settlements[id];
    await this.saveIndex(index);
  }

  listMembers(tripId: string): Promise<Member[]> { return this.listRelated<Member>('member', tripId); }
  createMember(input: NewMember): Promise<Member> { return this.createRelated<Member>('member', input); }
  updateMember(id: string, changes: Pick<Partial<Member>, 'name'>): Promise<Member> { return this.update<Member>('member', id, changes); }
  deleteMember(id: string): Promise<void> { return this.deleteEntity('member', id); }

  listExpenses(tripId: string): Promise<Expense[]> { return this.listRelated<Expense>('expense', tripId); }
  async createExpense(input: NewExpense): Promise<Expense> { this.assertAmount(input.amountMinor); return this.createRelated<Expense>('expense', input); }
  async updateExpense(id: string, changes: Partial<NewExpense>): Promise<Expense> {
    if (changes.amountMinor !== undefined) this.assertAmount(changes.amountMinor);
    return this.update<Expense>('expense', id, changes);
  }
  deleteExpense(id: string): Promise<void> { return this.deleteEntity('expense', id); }

  listSettlements(tripId: string): Promise<Settlement[]> { return this.listRelated<Settlement>('settlement', tripId); }
  async createSettlement(input: NewSettlement): Promise<Settlement> { this.assertAmount(input.amountMinor); return this.createRelated<Settlement>('settlement', input); }
  async updateSettlement(id: string, changes: Partial<NewSettlement>): Promise<Settlement> {
    if (changes.amountMinor !== undefined) this.assertAmount(changes.amountMinor);
    return this.update<Settlement>('settlement', id, changes);
  }
  deleteSettlement(id: string): Promise<void> { return this.deleteEntity('settlement', id); }

  private async get<T extends Entity>(type: EntityType, id: string): Promise<T | null> {
    await this.initialize();
    return (await this.storage.get(this.key(type, id))) ?? null;
  }

  private async update<T extends Entity>(type: EntityType, id: string, changes: object): Promise<T> {
    const current = await this.get<T>(type, id);
    if (!current) throw new Error(`${type} '${id}' does not exist.`);
    const updated = { ...current, ...changes, id: current.id, createdAt: current.createdAt, updatedAt: this.now() } as T;
    await this.storage.set(this.key(type, id), updated);
    return updated;
  }

  private async createRelated<T extends Entity & { tripId: string }>(type: RelatedType, input: object): Promise<T> {
    const entity = this.withMetadata<T>(input);
    if (!(await this.getTrip(entity.tripId))) throw new Error(`Trip '${entity.tripId}' does not exist.`);
    const index = await this.getIndex();
    const related = this.relatedIndex(index, type);
    (related[entity.tripId] ??= []).push(entity.id);
    await this.storage.set(this.key(type, entity.id), entity);
    await this.saveIndex(index);
    return entity;
  }

  private async listRelated<T extends Entity>(type: RelatedType, tripId: string): Promise<T[]> {
    const index = await this.getIndex();
    return this.getMany<T>((this.relatedIndex(index, type)[tripId] ?? []).map((id) => this.key(type, id)));
  }

  private async deleteEntity(type: RelatedType, id: string): Promise<void> {
    const entity = await this.get<Entity & { tripId: string }>(type, id);
    if (!entity) return;
    const index = await this.getIndex();
    const related = this.relatedIndex(index, type);
    related[entity.tripId] = (related[entity.tripId] ?? []).filter((entityId) => entityId !== id);
    await this.storage.remove(this.key(type, id));
    await this.saveIndex(index);
  }

  private async getIndex(): Promise<DatabaseIndex> { await this.initialize(); return (await this.storage.get(INDEX_KEY)) as DatabaseIndex; }
  private getMany<T>(keys: string[]): Promise<T[]> { return Promise.all(keys.map((key) => this.storage.get(key))).then((items) => items.filter((item): item is T => item != null)); }
  private saveIndex(index: DatabaseIndex): Promise<void> { return this.storage.set(INDEX_KEY, index); }
  private removeEntities(type: RelatedType, ids: string[]): Promise<void>[] { return ids.map((id) => this.storage.remove(this.key(type, id))); }
  private relatedIndex(index: DatabaseIndex, type: RelatedType): RelatedIndex { return index[`${type}s` as 'members' | 'expenses' | 'settlements']; }
  private withMetadata<T extends Entity>(data: object): T { const timestamp = this.now(); return { ...data, id: crypto.randomUUID(), createdAt: timestamp, updatedAt: timestamp } as T; }
  private key(type: EntityType, id: string): string { return `tem:${type}:${id}`; }
  private emptyIndex(): DatabaseIndex { return { trips: [], members: {}, expenses: {}, settlements: {} }; }
  private assertAmount(amount: number): void { if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('Amounts must be positive integers in the smallest currency unit.'); }
  private now(): string { return new Date().toISOString(); }
}
