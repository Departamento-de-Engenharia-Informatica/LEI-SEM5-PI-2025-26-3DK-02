
export interface IExecutedOperationPersistence {
    domainId: string;
    plannedOperationId: string;
    dock: string;
    vesselName: string;
    plannedStartTime: number;
    plannedEndTime: number;
    actualStartTime?: number;
    actualEndTime?: number;
    cranesUsed: number;
    status: "planned" | "started" | "completed" | "delayed";
    executedBy?: string;
    timestamp: Date;
}