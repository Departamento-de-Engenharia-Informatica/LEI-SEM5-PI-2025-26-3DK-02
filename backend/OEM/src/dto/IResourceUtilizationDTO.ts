export interface IResourceUtilizationDTO {
    resourceType: 'DOCK' | 'CRANE';
    resourceId: string;
    totalAllocatedTime: number;
    numberOfOperations: number;
}