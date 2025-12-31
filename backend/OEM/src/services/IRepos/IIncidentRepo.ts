import { Repo } from "../../core/infra/Repo";
import { Incident } from "../../domain/incident";
import { IncidentId } from "../../domain/incidentId";

export default interface IIncidentRepo extends Repo<Incident> {
    save(incident: Incident): Promise<Incident>;
    findByDomainId(id: IncidentId | string): Promise<Incident | null>;
    findAll(): Promise<Incident[]>;
    findByFilters(filters: { severity?: string, status?: string, vveId?: string, startDate?: string, endDate?: string }): Promise<Incident[]>;}