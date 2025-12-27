import { Result } from '../../core/logic/Result';
import { IResourceSummaryDTO } from '../../dto/IResourceSummaryDTO';

export default interface IResourceSummaryService {
    getSummary(
        resourceType: string,
        resourceId: string,
        startDate: string,
        endDate: string
    ): Promise<Result<IResourceSummaryDTO>>;
}