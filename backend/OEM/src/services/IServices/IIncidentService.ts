import { Result } from "../../core/logic/Result";
import IIncidentDTO from "../../dto/IIncidentDTO";

export default interface IIncidentService {
    createIncident(dto: IIncidentDTO): Promise<Result<IIncidentDTO>>;
    updateIncident(dto: IIncidentDTO): Promise<Result<IIncidentDTO>>;
    resolveIncident(domainId: string, endTime: Date): Promise<Result<IIncidentDTO>>;
    getIncidents(filters: { severity?: string, status?: string, vveId?: string, startDate?: string, endDate?: string }): Promise<Result<IIncidentDTO[]>>;    getIncidentById(domainId: string): Promise<Result<IIncidentDTO>>;
    removeVVEFromIncident(incidentId: string, vveId: string): Promise<Result<IIncidentDTO>>;
}