export interface IDockPlanDTO {
  dockId: string;
  craneMode: 'SINGLE' | 'MULTI';
  vesselSequence: {
    vesselId: string;
    plannedStart: string;
    plannedEnd: string;
  }[];
}


export interface IOperationPlanDTO {
  id?: string;

  vvnId: string;
  targetDay: string;

  algorithmUsed: 'EXHAUSTIVE' | 'HEURISTIC' | 'GENETIC';

  totalDelay: number;
  computationTimeMs: number;

  dockPlans: IDockPlanDTO[];

  status: 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

  createdAt?: string;
  createdBy?: string;
}
