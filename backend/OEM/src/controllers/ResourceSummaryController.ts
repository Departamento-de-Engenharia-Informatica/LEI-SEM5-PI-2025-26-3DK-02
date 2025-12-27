/*import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import IResourceSummaryController from './IResourceSummaryController';
import ResourceSummaryService from '../services/ResourceSummaryService';

@Service()
export default class ResourceSummaryController implements IResourceSummaryController {

    constructor(
        @Inject('resourceSummaryService')
        private resourceSummaryService: ResourceSummaryService
    ) {}

    // GET /api/operation-plans/resource-summary
    public async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const summaries = await this.resourceSummaryService.getAll();
            res.status(200).json(summaries);
        } catch (e) {
            next(e);
        }
    }

    // GET /api/operation-plans/resource-summary/:id
    public async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const summary = await this.resourceSummaryService.getById(id);

            if (!summary) {
                res.status(404).json({ message: 'Resource Summary not found' });
                return;
            }

            res.status(200).json(summary);
        } catch (e) {
            next(e);
        }
    }

    // POST /api/operation-plans/resource-summary
    public async create(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const result = await this.resourceSummaryService.create(req.body);
            res.status(201).json(result);
        } catch (e) {
            next(e);
        }
    }

    // PUT /api/operation-plans/resource-summary/:id
    public async update(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            const result = await this.resourceSummaryService.update(id, req.body);
            res.status(200).json(result);
        } catch (e) {
            next(e);
        }
    }

    // DELETE /api/operation-plans/resource-summary/:id
    public async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { id } = req.params;
            await this.resourceSummaryService.delete(id);
            res.status(204).send();
        } catch (e) {
            next(e);
        }
    }
}
*/