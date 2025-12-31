// src/services/IRepos/IIncidentTypeRepo.ts
import { IncidentType } from "../../domain/incidentType";
import { IncidentTypeId } from "../../domain/incidentTypeId";

export default interface IIncidentTypeRepo {
    save(incidentType: IncidentType): Promise<IncidentType>;
    findById(id: IncidentTypeId): Promise<IncidentType | null>;
    findByCode(code: string): Promise<IncidentType | null>;
    findAll(): Promise<IncidentType[]>;
    findByParentId(parentId: string): Promise<IncidentType[]>;
    findRootTypes(): Promise<IncidentType[]>;
    exists(incidentType: IncidentType): Promise<boolean>;
}