import { IOperationPersistence } from './IOperationPersistence';

export interface IOperationPlanPersistence {
  domainId: string;
  date: string;
  algorithm: string;
  totalDelay: number;
  createdBy: string;
  operations: IOperationPersistence[];
}
