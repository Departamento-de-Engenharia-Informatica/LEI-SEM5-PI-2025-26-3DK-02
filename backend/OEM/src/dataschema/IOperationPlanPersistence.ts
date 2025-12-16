export interface IDockPlanPersistence {
  dockId: string;
  craneMode: 'SINGLE' | 'MULTI';

  vesselSequence: {
    vesselId: string;
    plannedStart: Date;
    plannedEnd: Date;
  }[];
}

export interface IOperationPlanPersistence {
  domainId: string;       // Aggregate ID (OperationPlanId)
  vvnId: string;

  targetDay: Date;

  algorithmUsed: 'EXHAUSTIVE' | 'HEURISTIC' | 'GENETIC';

  totalDelay: number;
  computationTimeMs: number;

  dockPlans: IDockPlanPersistence[];

  status: 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

  createdBy: string;
  createdAt: Date;
}
