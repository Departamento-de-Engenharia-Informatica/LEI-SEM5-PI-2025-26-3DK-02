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
}