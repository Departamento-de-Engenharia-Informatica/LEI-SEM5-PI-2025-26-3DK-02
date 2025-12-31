// src/repos/incidentTypeRepo.ts
import { Service, Inject } from "typedi";
import mongoose from "mongoose";
import config from "../../config";

import IIncidentTypeRepo from "../services/IRepos/IIncidentTypeRepo";
import { IncidentType } from "../domain/incidentType";
import { IncidentTypeId } from "../domain/incidentTypeId";
import { IncidentTypeMap } from "../mappers/IncidentTypeMap";
import { IIncidentTypePersistence } from "../dataschema/IIncidentTypePersistence";

@Service()
export default class IncidentTypeRepo implements IIncidentTypeRepo {

    constructor(
        @Inject(config.schemas.incidentType.name)
        private incidentTypeSchema: mongoose.Model<IIncidentTypePersistence & mongoose.Document>
    ) {}

    public async exists(incidentType: IncidentType): Promise<boolean> {
        const idX = incidentType.id instanceof IncidentTypeId
            ? (<IncidentTypeId>incidentType.id)
            : incidentType.id;
        const query = { domainId: idX };
        const record = await this.incidentTypeSchema.findOne(query);
        return !!record;
    }

    public async save(incidentType: IncidentType): Promise<IncidentType> {
        const query = { domainId: incidentType.id.toString() };
        const persistence = IncidentTypeMap.toPersistence(incidentType);
        const existing = await this.incidentTypeSchema.findOne(query);

        if (!existing) {
            const created = await this.incidentTypeSchema.create(persistence);
            return IncidentTypeMap.toDomain(created);
        }

        await this.incidentTypeSchema.updateOne(query, persistence);
        return incidentType;
    }

    public async findById(id: IncidentTypeId): Promise<IncidentType | null> {
        const query = { domainId: id.toString() };
        const record = await this.incidentTypeSchema.findOne(query);
        return record ? IncidentTypeMap.toDomain(record) : null;
    }

    public async findByCode(code: string): Promise<IncidentType | null> {
        const record = await this.incidentTypeSchema.findOne({ code });
        return record ? IncidentTypeMap.toDomain(record) : null;
    }

    public async findAll(): Promise<IncidentType[]> {
        const records = await this.incidentTypeSchema.find({ isActive: true });
        return records.map(record => IncidentTypeMap.toDomain(record));
    }

    public async findByParentId(parentId: string): Promise<IncidentType[]> {
        const records = await this.incidentTypeSchema.find({
            parentTypeId: parentId,
            isActive: true
        });
        return records.map(record => IncidentTypeMap.toDomain(record));
    }

    public async findRootTypes(): Promise<IncidentType[]> {
        const records = await this.incidentTypeSchema.find({
            $or: [
                { parentTypeId: null },
                { parentTypeId: { $exists: false } }
            ],
            isActive: true
        });
        return records.map(record => IncidentTypeMap.toDomain(record));
    }
}