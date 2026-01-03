import { Service, Inject } from "typedi";
import mongoose from "mongoose";
import config from "../../config";

import IVVERepo from "../services/IRepos/IVVERepo"; 
import { VesselVisitExecution } from "../domain/vesselVisitExecution";
import { VesselVisitExecutionId } from "../domain/vesselVisitExecutionID";
import { VesselVisitExecutionMap } from "../mappers/VesselVisitExecutionMap";
import { IVVEPersistence } from "../dataschema/IVVEPersistence";

@Service()
export default class VesselVisitExecutionRepo implements IVVERepo {

    constructor(
        @Inject(config.schemas.vve.name) 
        private vveSchema: mongoose.Model<IVVEPersistence & mongoose.Document>
    ) {}

    public async findAll(): Promise<VesselVisitExecution[]> {
        const records = await this.vveSchema.find();
        return records.map(record => VesselVisitExecutionMap.toDomain(record));
    }

    public async save(vve: VesselVisitExecution): Promise<VesselVisitExecution> {
        const query = { domainId: vve.id.toString() };
        const existing = await this.vveSchema.findOne(query);

        const persistence = VesselVisitExecutionMap.toPersistence(vve);

        if (!existing) {
            const created = await this.vveSchema.create(persistence);
            return VesselVisitExecutionMap.toDomain(created);
        }

        await this.vveSchema.updateOne(query, persistence);
        return vve;
    }

    public async findByDomainId(id: VesselVisitExecutionId | string): Promise<VesselVisitExecution | null> {
        const record = await this.vveSchema.findOne({
            domainId: id.toString()
        });

        return record ? VesselVisitExecutionMap.toDomain(record) : null;
    }

    // Requisito: Verificar se já existe uma execução para uma VVN
    public async findByVvnId(vvnId: string): Promise<VesselVisitExecution[]> {
        const records = await this.vveSchema.find({ vvnId: vvnId });

        // Converte cada documento para entidade de domínio e remove possíveis nulos
        return records
            .map(record => VesselVisitExecutionMap.toDomain(record))
            .filter(r => r !== null) as VesselVisitExecution[];
    }


    public async exists(vve: VesselVisitExecution): Promise<boolean> {
        const record = await this.vveSchema.findOne({
            domainId: vve.id.toString()
        });
        return !!record;
    }

    // Added: find by filter with pagination support
    public async findByFilter(filter: {
        startDate?: Date;
        endDate?: Date;
        vesselIdentifier?: string;
        vvnId?: string;
        status?: string;
        skip?: number;
        limit?: number;
    }): Promise<{ items: VesselVisitExecution[]; total: number }> {

        const query: any = {};

        if (filter.startDate) {
            query.actualArrivalTime = { ...(query.actualArrivalTime || {}), $gte: filter.startDate };
        }

        if (filter.endDate) {
            query.actualArrivalTime = { ...(query.actualArrivalTime || {}), $lte: filter.endDate };
        }

        if (filter.vvnId) {
            // exact match for vvnId
            query.vvnId = filter.vvnId;
        }

        if (filter.vesselIdentifier) {
            // match exact vessel identifier; adjust to regex if partial match desired
            // partial, case-insensitive match
            query.vesselIdentifier = { $regex: new RegExp(filter.vesselIdentifier, 'i') };
        }

        if (filter.status) {
            // case-insensitive match for status
            query.status = { $regex: new RegExp(filter.status, 'i') };
        }

        const skip = filter.skip ?? 0;
        const limit = filter.limit ?? 50;

        const total = await this.vveSchema.countDocuments(query);

        const records = await this.vveSchema
            .find(query)
            .sort({ actualArrivalTime: -1 })
            .skip(skip)
            .limit(limit);

        const items = records
            .map(record => VesselVisitExecutionMap.toDomain(record))
            .filter(r => r !== null) as VesselVisitExecution[];

        return { items, total };
    }
}