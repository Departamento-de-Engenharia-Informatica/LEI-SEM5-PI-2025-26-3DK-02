// src/mappers/IncidentMap.ts
import { Mapper } from "../core/infra/Mapper";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Incident } from "../domain/incident";
import IIncidentDTO from "../dto/IIncidentDTO";
import { IIncidentPersistence } from "../dataschema/IIncidentPersinstence";

export class IncidentMap extends Mapper<Incident> {

    // Converte a Entidade para DTO (Envia para a SPA/API)
    public static toDTO(incident: Incident): IIncidentDTO {
        return {
            domainId: incident.id.toString(),
            incidentTypeId: incident.incidentTypeId,
            description: incident.description,
            severity: incident.severity,
            status: incident.status,
            startTime: incident.startTime.toISOString(),
            endTime: incident.endTime ? incident.endTime.toISOString() : undefined,
            durationMinutes: incident.durationMinutes,
            responsibleUserId: incident.responsibleUserId,
            affectedVVEIds: incident.affectedVVEIds
        };
    }

    // Converte os dados da Base de Dados para a Entidade de Domínio (Lê da DB)
    public static toDomain(raw: IIncidentPersistence): Incident {
        const incidentOrError = Incident.create(
            {
                incidentTypeId: raw.incidentTypeId,
                description: raw.description,
                severity: raw.severity as 'minor' | 'major' | 'critical',
                status: raw.status as 'active' | 'resolved',
                startTime: new Date(raw.startTime),
                endTime: raw.endTime ? new Date(raw.endTime) : undefined,
                durationMinutes: raw.durationMinutes,
                responsibleUserId: raw.responsibleUserId,
                affectedVVEIds: raw.affectedVVEIds
            },
            new UniqueEntityID(raw.domainId)
        );

        if (incidentOrError.isFailure) {
            console.log(incidentOrError.error);
            return null;
        }

        return incidentOrError.getValue();
    }

    // Converte a Entidade para o formato da Base de Dados (Guarda na DB)
    public static toPersistence(incident: Incident): IIncidentPersistence {
        return {
            domainId: incident.id.toString(),
            incidentTypeId: incident.incidentTypeId,
            description: incident.description,
            severity: incident.severity,
            status: incident.status,
            startTime: incident.startTime, 
            endTime: incident.endTime,
            durationMinutes: incident.durationMinutes,
            responsibleUserId: incident.responsibleUserId,
            affectedVVEIds: incident.affectedVVEIds
        };
    }
}