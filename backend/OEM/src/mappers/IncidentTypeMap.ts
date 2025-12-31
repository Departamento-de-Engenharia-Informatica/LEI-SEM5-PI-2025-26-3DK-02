// src/mappers/IncidentTypeMap.ts
import { Mapper } from "../core/infra/Mapper";
import { IncidentType } from "../domain/incidentType";
import IIncidentTypeDTO from "../dto/IIncidentTypeDTO";
import { IIncidentTypePersistence } from "../dataschema/IIncidentTypePersistence";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

export class IncidentTypeMap extends Mapper<IncidentType> {

    public static toDTO(incidentType: IncidentType): IIncidentTypeDTO {
        return {
            domainId: incidentType.id.toString(),
            code: incidentType.code,
            name: incidentType.name,
            description: incidentType.description,
            severity: incidentType.severity,
            parentTypeId: incidentType.parentTypeId,
            isActive: incidentType.isActive,
            createdBy: incidentType.createdBy,
            createdAt: incidentType.createdAt.toISOString()
        };
    }

    public static toDomain(raw: IIncidentTypePersistence): IncidentType {
        const incidentTypeOrError = IncidentType.create(
            {
                code: raw.code,
                name: raw.name,
                description: raw.description,
                severity: raw.severity,
                parentTypeId: raw.parentTypeId,
                isActive: raw.isActive
            },
            raw.createdBy,
            new UniqueEntityID(raw.domainId)
        );

        if (incidentTypeOrError.isFailure) {
            throw new Error(incidentTypeOrError.errorValue().toString());
        }

        return incidentTypeOrError.getValue();
    }

    public static toPersistence(incidentType: IncidentType): IIncidentTypePersistence {
        return {
            domainId: incidentType.id.toString(),
            code: incidentType.code,
            name: incidentType.name,
            description: incidentType.description,
            severity: incidentType.severity,
            parentTypeId: incidentType.parentTypeId,
            isActive: incidentType.isActive,
            createdBy: incidentType.createdBy,
            createdAt: incidentType.createdAt
        };
    }
}