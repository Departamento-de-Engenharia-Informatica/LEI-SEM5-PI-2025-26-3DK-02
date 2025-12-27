export interface ResourceSummary {
  resourceType: string;
  resourceId: string;
  totalAllocatedTime: number;
  numberOfOperations: number;
  startDate?: string;
  endDate?: string;
}
