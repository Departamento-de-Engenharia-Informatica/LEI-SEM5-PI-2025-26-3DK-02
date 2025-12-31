// ----------------------
// MAIN DTO RETURNED BY BACKEND
// ----------------------
export interface VesselVisitExecutionDto {
  domainId: string;
  vvnId: string;
  vesselIdentifier: string;
  actualArrivalTime: string;
  creatorUserId: string;
  status: string;
  plannedDockId: string;
}

// ----------------------
// CREATE DTO (POST)
// ----------------------
export interface CreatingVesselVisitExecutionDTO {
  vvnId: string;
  vesselIdentifier: string;
  actualArrivalTime: string;
  creatorUserId: string;
  status: string;
}
