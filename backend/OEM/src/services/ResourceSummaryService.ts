import { Service, Inject } from 'typedi';
import config from '../../config';
import { Result } from '../core/logic/Result';
import IResourceSummaryRepo from './IRepos/IResourceSummaryRepo';
import IResourceSummaryService from './IServices/IResourceSummaryService'; 
import { IResourceSummaryDTO } from '../dto/IResourceSummaryDTO';
import { ResourceSummaryMap } from '../mappers/ResourceSummaryMap';

@Service()
export default class ResourceSummaryService implements IResourceSummaryService { 

    constructor(
        @Inject(config.repos.resourceSummary.name) private repo: IResourceSummaryRepo
    ) {}

    public async getSummary(
        resourceType: string,
        resourceId: string,
        startDate: string,
        endDate: string
    ): Promise<Result<IResourceSummaryDTO>> {

        try {
            const start = new Date(startDate);
            const end = new Date(endDate);

            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                return Result.fail<IResourceSummaryDTO>('Invalid date format');
            }

            if (start > end) {
                return Result.fail<IResourceSummaryDTO>('Start date must be before end date');
            }

            const summary = await this.repo.getSummary(resourceType, resourceId, start, end);
            const dto = ResourceSummaryMap.toDTO(summary);

            return Result.ok<IResourceSummaryDTO>(dto);

        } catch (e) {
            return Result.fail<IResourceSummaryDTO>(e.message);
        }
    }
}