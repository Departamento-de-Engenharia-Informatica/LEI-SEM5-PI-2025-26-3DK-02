import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from '../../config';
import IResourceSummaryController from './IControllers/IResourceSummaryController';
import ResourceSummaryService from '../services/ResourceSummaryService';

@Service()
export default class ResourceSummaryController implements IResourceSummaryController {

    constructor(
        @Inject(config.services.resourceSummary.name) private service: ResourceSummaryService
    ) {}

    public async getResourceSummary(req: Request, res: Response, next: NextFunction): Promise<Response> {
        try {
            const { resourceType, resourceId, startDate, endDate } = req.query;

            // ValidaÃ§Ã£o bÃ¡sica
            if (!resourceType || !resourceId || !startDate || !endDate) {
                return res.status(400).json({
                    message: 'Missing required parameters: resourceType, resourceId, startDate, endDate'
                });
            }

            const result = await this.service.getSummary(
                resourceType as string,
                resourceId as string,
                startDate as string,
                endDate as string
            );

            if (result.isFailure) {
                return res.status(400).json({ message: result.errorValue() });
            }

            const dto = result.getValue();

            // Se nÃ£o houver operaÃ§Ãµes, retorna 404
            if (dto.numberOfOperations === 0) {
                return res.status(404).json({
                    message: 'No saved Operation Plans found for the specified criteria'
                });
            }

            return res.status(200).json(dto);

        } catch (e) {
            return next(e);
        }
    }
}
