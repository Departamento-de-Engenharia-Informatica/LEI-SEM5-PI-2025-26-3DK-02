import { Request, Response, NextFunction } from 'express';

export default interface IResourceSummaryController {
    getResourceSummary(req: Request, res: Response, next: NextFunction): Promise<Response>;
}
