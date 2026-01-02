export type IncidentSeverity = 'Minor' | 'Major' | 'Critical';

export interface IncidentTypeDTO {
  domainId: string;
  code: string;
  name: string;
  description: string;
  severity: IncidentSeverity;
  parentTypeId?: string;
  isActive: boolean;
  createdBy?: string;
  createdAt?: string;
}

export interface CreateIncidentTypeDTO {
  code: string;
  name: string;
  description: string;
  severity: IncidentSeverity;
  parentTypeId?: string;
  createdBy?: string;
}
