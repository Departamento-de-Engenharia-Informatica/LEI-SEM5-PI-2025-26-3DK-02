// src/controllers/IControllers/IIncidentController.ts
import { Request, Response, NextFunction } from "express";

export default interface IIncidentController {
    createIncident(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    getIncidents(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    addVVEToIncident(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    resolveIncident(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    deleteIncident(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
}