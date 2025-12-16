export interface ICreateOperationPlanDTO {
  vvnId: string;
  targetDay: string; // ISO date from frontend

  algorithm: 'AUTO' | 'EXHAUSTIVE' | 'HEURISTIC' | 'GENETIC';
}
