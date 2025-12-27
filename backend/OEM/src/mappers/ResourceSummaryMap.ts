import { Mapper } from '../core/infra/Mapper';
import { ResourceSummary } from '../domain/resourceSummary';
import { IResourceSummaryDTO } from '../dto/IResourceSummaryDTO';
import { IResourcesSummaryPersistence } from '../dataschema/IResourcesSummaryPersistence';

export class ResourceSummaryMap implements Mapper<ResourceSummary> {

    public static toDTO(resourceSummary: ResourceSummary): IResourceSummaryDTO {
        return {
            resourceType: resourceSummary.resourceType,
            resourceId: resourceSummary.resourceId,
            totalAllocatedTime: resourceSummary.totalAllocatedTime,
            numberOfOperations: resourceSummary.numberOfOperations,
            startDate: resourceSummary.startDate?.toISOString(),
            endDate: resourceSummary.endDate?.toISOString()
        };
    }

    public static toDomain(raw: IResourcesSummaryPersistence): ResourceSummary {
        const resourceSummaryOrError = ResourceSummary.create({
            resourceType: raw.resourceType,
            resourceId: raw.resourceId,
            totalAllocatedTime: raw.totalAllocatedTime,
            numberOfOperations: raw.numberOfOperations,
            startDate: raw.startDate,
            endDate: raw.endDate
        });

        return resourceSummaryOrError.isSuccess ? resourceSummaryOrError.getValue() : null;
    }

    public static toPersistence(resourceSummary: ResourceSummary): IResourcesSummaryPersistence {
        return {
            resourceType: resourceSummary.resourceType,
            resourceId: resourceSummary.resourceId,
            totalAllocatedTime: resourceSummary.totalAllocatedTime,
            numberOfOperations: resourceSummary.numberOfOperations,
            startDate: resourceSummary.startDate,
            endDate: resourceSummary.endDate
        };
    }
}