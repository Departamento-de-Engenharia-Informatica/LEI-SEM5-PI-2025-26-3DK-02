import { IExecutedOperationPersistence } from "./IExecutedOperationPersistence";

export interface IVVEPersistence {

    domainId: string;
    vvnId: string;
    vesselIdentifier: string;
    actualArrivalTime: Date;
    actualBerthTime?: Date;
    actualDockId?: string;
    actualUnberthTime?: Date;
    actualPortDepartureTime?: Date;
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
    // persisted / overridden metrics (minutes)
    metrics?: {
        totalTurnaroundMinutes?: number | null;
        berthOccupancyMinutes?: number | null;
        waitingForBerthMinutes?: number | null;
        arrivalDelayMinutes?: number | null;
        departureDelayMinutes?: number | null;
        operationsDelayMinutes?: number | null;
    };
}
