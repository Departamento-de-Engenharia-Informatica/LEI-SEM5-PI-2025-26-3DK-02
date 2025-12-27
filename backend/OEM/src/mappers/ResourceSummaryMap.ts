/*import { ResourceSummary } from '../domain/resourceSummary';
import { IResourceSummaryPersistence } from '../dataschema/IResourceSummaryPersistence';

export class ResourceSummaryMap {
    static toDomain(raw: IResourceSummaryPersistence): ResourceSummary {
        return new ResourceSummary({
            domainId: raw.domainId,
            vvnId: raw.vvnId,
            date: raw.date,
            totalResourcesUsed: raw.totalResourcesUsed,
            createdBy: raw.createdBy,
            resources: raw.resources.map(r => ({
                resourceId: r.resourceId,
                resourceName: r.resourceName,
                hoursUsed: r.hoursUsed,
                cost: r.cost
            })),
            auditLogs: raw.auditLogs
        });
    }

    static toPersistence(resourceSummary: ResourceSummary): IResourceSummaryPersistence {
        return {
            domainId: resourceSummary.domainId,
            vvnId: resourceSummary.vvnId,
            date: resourceSummary.date,
            totalResourcesUsed: resourceSummary.totalResourcesUsed,
            createdBy: resourceSummary.createdBy,
            resources: resourceSummary.resources.map(r => ({
                resourceId: r.resourceId,
                resourceName: r.resourceName,
                hoursUsed: r.hoursUsed,
                cost: r.cost
            })),
            auditLogs: resourceSummary.auditLogs
        };
    }
}
*/