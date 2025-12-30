// src/dataschema/IIncidentPersistence.ts

export interface IIncidentPersistence {
    domainId: string;
    incidentTypeId: string;
    description: string;
    severity: string;
    status: string;
    startTime: Date;
    endTime?: Date;
    durationMinutes?: number;
    responsibleUserId: string;
    affectedVVEIds: string[];
}