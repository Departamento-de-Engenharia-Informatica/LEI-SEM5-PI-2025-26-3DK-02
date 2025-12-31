// src/controllers/IControllers/IIncidentTypeController.ts
import { Request, Response, NextFunction } from 'express';

export default interface IIncidentTypeController {
    createIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response>;
    updateIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response>;
    getIncidentTypeById(req: Request, res: Response, next: NextFunction): Promise<Response>;
    getAllIncidentTypes(req: Request, res: Response, next: NextFunction): Promise<Response>;
    getIncidentTypesByParent(req: Request, res: Response, next: NextFunction): Promise<Response>;
    getRootIncidentTypes(req: Request, res: Response, next: NextFunction): Promise<Response>;
    getHierarchy(req: Request, res: Response, next: NextFunction): Promise<Response>;
    deactivateIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response>;
}