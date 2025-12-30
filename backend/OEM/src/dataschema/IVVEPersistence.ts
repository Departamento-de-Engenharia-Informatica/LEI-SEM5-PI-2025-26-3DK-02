import { IExecutedOperationPersistence } from "./IExecutedOperationPersistence";

export interface IVVEPersistence {

    domainId: string;
    vvnId: string;
    vesselIdentifier: string;
    actualArrivalTime: Date;
    actualBerthTime?: Date;
    actualDockId?: string;
    plannedDockId: string;
    creatorUserId: string;
    status: string;
    executedOperations: IExecutedOperationPersistence[];
    auditLogs: {
        timestamp: number;
        updatedBy: string;
        field: string;
        oldValue: any;
        newValue: any;
    }[];
    notes: string[];
}
