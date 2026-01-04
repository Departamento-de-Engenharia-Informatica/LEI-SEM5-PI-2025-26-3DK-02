// vve.dto.ts

export interface ExecutedOperationDto {
  domainId: string;        // O UUID (importante para o backend)
  plannedOperationId: string;
  dock: string;
  vesselName: string;
  plannedStartTime: number;
  plannedEndTime: number;
  actualStartTime?: number;
  actualEndTime?: number;
  cranesUsed: number;
  status: 'planned' | 'started' | 'completed' | 'delayed';
  executedBy?: string;
}

export interface VesselVisitExecutionDto {
  domainId: string;
  vvnId: string;
  vesselIdentifier: string;
  actualArrivalTime: string;
  actualDockId?: string;
  creatorUserId: string;
  status: string;
  plannedDockId: string;
  // Adicionar a lista de operações
  executedOperations?: ExecutedOperationDto[];
  // execution metrics provided by backend (minutes)
  metrics?: {
    totalTurnaroundMinutes?: number | null;
    berthOccupancyMinutes?: number | null;
    waitingForBerthMinutes?: number | null;
    arrivalDelayMinutes?: number | null;
    departureDelayMinutes?: number | null;
    operationsDelayMinutes?: number | null;
  };
}

export interface CreatingVesselVisitExecutionDTO {
  vvnId: string;
  vesselIdentifier: string;
  actualArrivalTime: string;
  
  creatorUserId: string;
  status: string;
  // Se precisares de enviar operações na criação
  executedOperations?: any[];
  plannedDockId: string;
}
