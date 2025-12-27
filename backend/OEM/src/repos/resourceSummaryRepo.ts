/*import { Service, Inject } from "typedi";
import mongoose from "mongoose";
import config from "../../config";

import IResourceSummaryRepo from "../services/IRepos/IResourceSummaryRepo";
import { ResourceSummary } from "../domain/resourceSummary";
import { ResourceSummaryMap } from "../mappers/ResourceSummaryMap";
import { IResourceSummaryPersistence } from "../dataschema/IResourceSummaryPersistence";

@Service()
export default class ResourceSummaryRepo implements IResourceSummaryRepo {

    constructor(
        @Inject(config.schemas.resourceSummary.name)
        private resourceSummarySchema: mongoose.Model<
            IResourceSummaryPersistence & mongoose.Document
        >
    ) {}

    public async save(summary: ResourceSummary): Promise<ResourceSummary> {
        const query = { domainId: summary.id.toString() };
        const existing = await this.resourceSummarySchema.findOne(query);

        const persistence = ResourceSummaryMap.toPersistence(summary);

        if (!existing) {
            const created = await this.resourceSummarySchema.create(persistence);
            return ResourceSummaryMap.toDomain(created);
        }

        await this.resourceSummarySchema.updateOne(query, persistence);
        return summary;
    }

    public async findByDomainId(domainId: string): Promise<ResourceSummary | null> {
        const record = await this.resourceSummarySchema.findOne({ domainId });
        return record ? ResourceSummaryMap.toDomain(record) : null;
    }

    public async findAll(): Promise<ResourceSummary[]> {
        const records = await this.resourceSummarySchema.find();
        return records.map(ResourceSummaryMap.toDomain);
    }
}
*/