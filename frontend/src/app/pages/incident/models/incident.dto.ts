// ----------------------
// MAIN DTO RETURNED BY BACKEND (IIncidentDTO)
// ----------------------
export interface IncidentDto {
  domainId: string;
  incidentTypeId: string;
  description: string;
  severity: 'minor' | 'major' | 'critical';
  status: 'active' | 'resolved';
  startTime: string;
  endTime?: string;
  durationMinutes?: number;
  responsibleUserId: string;
  affectedVVEIds: string[];
  creatorUserId: string;
}

// ----------------------
// CREATE DTO (POST /api/incidents)
// ----------------------
export interface CreatingIncidentDTO {
  incidentTypeId: string;
  description: string;
  severity: string;
  startTime: string;
  responsibleUserId: string;
  affectedScope: 'all-ongoing' | 'manual' | 'upcoming';
  affectedVVEIds?: string[];
}
