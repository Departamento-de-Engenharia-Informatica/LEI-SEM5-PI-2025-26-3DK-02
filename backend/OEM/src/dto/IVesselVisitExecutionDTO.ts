import IExecutedOperationDTO from "./IExecutedOperationDTO";

export default interface IVVEDTO {
    domainId?: string;         
    vvnId: string;              
    vesselIdentifier: string;   
    plannedDockId: string;
    actualArrivalTime: string;
    actualBerthTime?: string;
    actualDockId?: string;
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
}
