export interface IResourceSummaryPersistence {
    domainId: string;
    vvnId: string;
    date: string;
    totalResourcesUsed: number;
    createdBy: string;
    resources: Array<{
        resourceId: string;
        resourceName: string;
        hoursUsed: number;
        cost?: number;
    }>;
    auditLogs?: Array<{
        timestamp: number;
        updatedBy: string;
        changeReason: string;
        fieldsChanged: string[];
    }>;
}
