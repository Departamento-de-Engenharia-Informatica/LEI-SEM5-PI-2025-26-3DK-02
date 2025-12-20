import { IOperationPersistence } from './IOperationPersistence';

export interface IOperationPlanPersistence {
  domainId: string;
  vvnId: string;
  date: string;
  algorithm: string;
  totalDelay: number;
  createdBy: string;
  operations: IOperationPersistence[];
    auditLogs?: Array<{
        timestamp: number;
        updatedBy: string;
        changeReason: string;
        fieldsChanged: string[];
    }>;
}
