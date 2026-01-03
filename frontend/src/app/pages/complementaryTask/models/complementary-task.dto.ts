export interface ComplementaryTaskDto {
  id: string;
  vesselVisitId: string;
  categoryId: string;
  title: string;
  description?: string;
  startTime: string;
  endTime?: string;
  runsInParallel: boolean;
}

export interface CreatingComplementaryTaskDTO {
  vesselVisitId: string;
  categoryId: string;
  title: string;
  description?: string;
  startTime: string;
  endTime?: string;
  runsInParallel: boolean;
}

