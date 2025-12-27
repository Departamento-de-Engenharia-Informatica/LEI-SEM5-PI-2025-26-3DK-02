export interface IResourcesSummaryPersistence {
    resourceType: string;
    resourceId: string;
    totalAllocatedTime: number;
    numberOfOperations: number;
    startDate?: Date;
    endDate?: Date;
}