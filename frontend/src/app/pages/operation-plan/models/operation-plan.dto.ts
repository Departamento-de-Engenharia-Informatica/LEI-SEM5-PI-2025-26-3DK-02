// src/app/pages/operation-plan/models/operation-plan.dto.ts

export interface OperationPlanDto {
  domainId: string;
  vvnId: string;
  date: string;
  algorithm: string;
  totalDelay: number;
  createdAt: string;
  createdBy: string;

  // summary info (can be derived from operations)
  vesselIdentifier?: string;
  dock?: string;
  startTime?: number;
  endTime?: number;
}
