// src/services/IServices/IIncidentTypeService.ts
import { Result } from "../../core/logic/Result";
import IIncidentTypeDTO from "../../dto/IIncidentTypeDTO";

export default interface IIncidentTypeService {
    createIncidentType(dto: IIncidentTypeDTO, createdBy: string): Promise<Result<IIncidentTypeDTO>>;
    updateIncidentType(id: string, updates: Partial<IIncidentTypeDTO>): Promise<Result<IIncidentTypeDTO>>;
    getIncidentTypeById(id: string): Promise<Result<IIncidentTypeDTO>>;
    getAllIncidentTypes(): Promise<Result<IIncidentTypeDTO[]>>;
    getIncidentTypesByParent(parentId: string): Promise<Result<IIncidentTypeDTO[]>>;
    getRootIncidentTypes(): Promise<Result<IIncidentTypeDTO[]>>;
    getHierarchy(): Promise<Result<any>>;
    deactivateIncidentType(id: string): Promise<Result<void>>;
}