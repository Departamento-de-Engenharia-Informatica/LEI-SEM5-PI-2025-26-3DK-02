// src/dto/IIncidentTypeDTO.ts
export default interface IIncidentTypeDTO {
    domainId?: string;
    code: string;                      // T-INC001
    name: string;                      // Equipment Failure
    description: string;
    severity: "Minor" | "Major" | "Critical";
    parentTypeId?: string;             // ID do parent type (null se root)
    isActive?: boolean;
    createdBy?: string;
    createdAt?: string;
}