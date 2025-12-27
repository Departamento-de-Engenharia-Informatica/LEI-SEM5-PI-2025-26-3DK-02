export interface IResourceSummaryDTO {
    resourceType: 'DOCK' | 'CRANE';
    resourceId: string;
    totalAllocatedTime: number;
    numberOfOperations: number;
}