import { ResourceSummary } from '../../domain/resourceSummary';

export default interface IResourceSummaryRepo {
    getSummary(
        resourceType: string,
        resourceId: string,
        startDate: Date,
        endDate: Date
    ): Promise<ResourceSummary>;
}
