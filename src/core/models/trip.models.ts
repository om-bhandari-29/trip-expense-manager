import { IExpense } from "./expense.model";
// import { ITripMember } from "./member.model";

export interface ITrip {
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  members: string[];
}
