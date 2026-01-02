export interface OperationDTO {
  dock: string;
  vesselName: string;
  startTime: number;
  endTime: number;
  cranesUsed: number;
}

export interface OperationPlanDTO {
  domainId: string;
  vvnId: string;
  date: string;
  algorithm: string;
  totalDelay: number;
  operations: OperationDTO[];
  updatedBy?: string;
  changeReason?: string;
}

export interface CreateOperationPlanDTO {
  vvnId: string;
  date: string;
  algorithm: string;
  totalDelay: number;
  operations: OperationDTO[];
  createdBy?: string;
}

export interface UpdateOperationPlanDTO {
  date?: string;
  algorithm?: string;
  totalDelay?: number;
  operations?: OperationDTO[];
  updatedBy?: string;
  changeReason: string; // Obrigatório no Backend
}

// Interface auxiliar para os VVNs em falta (Dropdown do Create)
export interface MissingPlanVVN {
  vvnId: string;
  vesselIdentifier: string;
  actualArrivalTime: string;
  plannedDockId?: string;
}
