// src/services/IncidentService.ts
import { Service, Inject } from "typedi";
import config from "../../config";
import { Result } from "../core/logic/Result";
import IIncidentService from "./IServices/IIncidentService";
import IIncidentDTO from "../dto/IIncidentDTO";
import { Incident } from "../domain/incident";
import { IncidentMap } from "../mappers/IncidentMap";
import IIncidentRepo from "../services/IRepos/IIncidentRepo";

@Service()
export default class IncidentService implements IIncidentService {

    constructor(
        @Inject(config.repos.incident.name) private incidentRepo: IIncidentRepo,
    ) {}

    public async createIncident(dto: IIncidentDTO): Promise<Result<IIncidentDTO>> {
        try {
            const incidentOrError = Incident.create({
                incidentTypeId: dto.incidentTypeId,
                description: dto.description,
                severity: dto.severity as any,
                status: (dto.status || 'active') as any,
                startTime: new Date(dto.startTime),
                responsibleUserId: dto.responsibleUserId,
                affectedVVEIds: dto.affectedVVEIds || []
            });

            if (incidentOrError.isFailure) {
                return Result.fail<IIncidentDTO>(incidentOrError.errorValue());
            }

            const incident = incidentOrError.getValue();

            await this.incidentRepo.save(incident);

            return Result.ok<IIncidentDTO>(IncidentMap.toDTO(incident));

        } catch (error) {
            return Result.fail<IIncidentDTO>(`Failed to create incident: ${error.message}`);
        }
    }


    public async resolveIncident(domainId: string, endTime: Date): Promise<Result<IIncidentDTO>> {
        try {
            const incident = await this.incidentRepo.findByDomainId(domainId);

            if (!incident) {
                return Result.fail<IIncidentDTO>("Incident not found");
            }

            const result = incident.resolve(endTime);

            if (result.isFailure) {
                return Result.fail<IIncidentDTO>(result.errorValue());
            }

            await this.incidentRepo.save(incident);
            return Result.ok<IIncidentDTO>(IncidentMap.toDTO(incident));

        } catch (error) {
            return Result.fail<IIncidentDTO>(`Error resolving incident: ${error.message}`);
        }
    }

    public async updateIncident(dto: IIncidentDTO): Promise<Result<IIncidentDTO>> {
        try {
            if (!dto.domainId) return Result.fail<IIncidentDTO>("ID is required");

            const incident = await this.incidentRepo.findByDomainId(dto.domainId);
            if (!incident) return Result.fail<IIncidentDTO>("Incident not found");

            if (dto.affectedVVEIds) {
                incident.associateVVEs(dto.affectedVVEIds);
            }

            await this.incidentRepo.save(incident);
            return Result.ok<IIncidentDTO>(IncidentMap.toDTO(incident));

        } catch (error) {
            return Result.fail<IIncidentDTO>(error.message);
        }
    }
    public async removeVVEFromIncident(incidentId: string, vveId: string): Promise<Result<IIncidentDTO>> {
        try {
            const incident = await this.incidentRepo.findByDomainId(incidentId);

            if (!incident) {
                return Result.fail<IIncidentDTO>("Incident not found");
            }

            incident.detachVVE(vveId);

            await this.incidentRepo.save(incident);
            return Result.ok<IIncidentDTO>(IncidentMap.toDTO(incident));
        } catch (error) {
            return Result.fail<IIncidentDTO>(error.message);
        }
    }

    public async getIncidents(filters: {
        severity?: string,
        status?: string,
        vveId?: string,
        startDate?: string, 
        endDate?: string    
    }): Promise<Result<IIncidentDTO[]>> {
        try {
            const incidents = await this.incidentRepo.findByFilters(filters);
            const dtos = incidents.map(inc => IncidentMap.toDTO(inc));
            return Result.ok<IIncidentDTO[]>(dtos);
        } catch (error) {
            return Result.fail<IIncidentDTO[]>(error.message);
        }
    }

    public async getIncidentById(domainId: string): Promise<Result<IIncidentDTO>> {
        const incident = await this.incidentRepo.findByDomainId(domainId);
        if (!incident) return Result.fail<IIncidentDTO>("Incident not found");
        return Result.ok<IIncidentDTO>(IncidentMap.toDTO(incident));
    }
}