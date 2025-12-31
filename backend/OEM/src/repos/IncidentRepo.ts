// src/repos/IncidentRepo.ts
import { Service, Inject } from "typedi";
import mongoose from "mongoose";
import config from "../../config";

import IIncidentRepo from "../services/IRepos/IIncidentRepo";
import { Incident } from "../domain/incident";
import { IncidentId } from "../domain/incidentId";
import { IncidentMap } from "../mappers/IncidentMap";
import { IIncidentPersistence } from "../dataschema/IIncidentPersinstence";

@Service()
export default class IncidentRepo implements IIncidentRepo {

    constructor(
        @Inject(config.schemas.incident.name)
        private incidentSchema: mongoose.Model<IIncidentPersistence & mongoose.Document>
    ) {}

    public async exists(incident: Incident): Promise<boolean> {
        const idX = incident.id instanceof IncidentId ? (<IncidentId>incident.id).toValue() : incident.id;
        const query = { domainId: idX };
        const record = await this.incidentSchema.findOne(query);
        return !!record;
    }

    public async save(incident: Incident): Promise<Incident> {
        const query = { domainId: incident.id.toString() };
        const persistence = IncidentMap.toPersistence(incident);
        const existing = await this.incidentSchema.findOne(query);

        if (!existing) {
            const created = await this.incidentSchema.create(persistence);
            return IncidentMap.toDomain(created);
        }

        await this.incidentSchema.updateOne(query, persistence);
        return incident;
    }

    public async findByDomainId(id: IncidentId | string): Promise<Incident | null> {
        const query = { domainId: id.toString() };
        const record = await this.incidentSchema.findOne(query);

        return record ? IncidentMap.toDomain(record) : null;
    }

    public async findAll(): Promise<Incident[]> {
        const records = await this.incidentSchema.find();
        return records.map(record => IncidentMap.toDomain(record));
    }


    public async findByFilters(filters: {
        severity?: string,
        status?: string,
        vveId?: string,
        startDate?: string,
        endDate?: string    
    }): Promise<Incident[]> {
        const query: any = {};

        if (filters.severity) query.severity = filters.severity;
        if (filters.status) query.status = filters.status;
        if (filters.vveId) query.affectedVVEIds = filters.vveId;

        if (filters.startDate || filters.endDate) {
            query.startTime = {};
            if (filters.startDate) {
                query.startTime.$gte = new Date(filters.startDate);
            }
            if (filters.endDate) {
                query.startTime.$lte = new Date(filters.endDate);
            }
        }

        const records = await this.incidentSchema.find(query);
        return records.map(record => IncidentMap.toDomain(record));
    }
}