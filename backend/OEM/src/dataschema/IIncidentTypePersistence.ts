// src/dataschema/IIncidentTypePersistence.ts
export interface IIncidentTypePersistence {
    domainId: string;
    code: string;
    name: string;
    description: string;
    severity: "Minor" | "Major" | "Critical";
    parentTypeId?: string;
    isActive: boolean;
    createdBy: string;
    createdAt: Date;
}