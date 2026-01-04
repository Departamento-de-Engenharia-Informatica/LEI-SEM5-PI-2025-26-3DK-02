import IExecutedOperationDTO from "./IExecutedOperationDTO";

export default interface IVVEDTO {
    domainId?: string;         
    vvnId: string;              
    vesselIdentifier: string;   
    plannedDockId: string;
    actualArrivalTime: string;
    actualBerthTime?: string;
    actualDockId?: string;
    actualUnberthTime?: string;
    actualPortDepartureTime?: string;
    creatorUserId: string;
    status?: string;
    executedOperations?: IExecutedOperationDTO[];
    auditLogs?: {
        timestamp: number;
        updatedBy: string;
        field: string;
        oldValue: any;
        newValue: any;
    }[];
    notes?: string[];

    // Added: computed metrics to support reporting/search requirements
    metrics?: {
        // minutes
        totalTurnaroundMinutes?: number | null;
        berthOccupancyMinutes?: number | null;
        waitingForBerthMinutes?: number | null;
        // minutes (arrival/departure delays if scheduled times available)
        arrivalDelayMinutes?: number | null;
        departureDelayMinutes?: number | null;
        // aggregated operations delay in minutes
        operationsDelayMinutes?: number | null;
        // optional: offset from unberth to port departure (minutes) provided by the completion dialog
        departureOffsetMinutes?: number | null;
    };
}
