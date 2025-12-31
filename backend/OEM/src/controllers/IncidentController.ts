// src/controllers/IncidentController.ts
import { Request, Response, NextFunction } from "express";
import { Inject, Service } from "typedi";
import config from "../../config";

import IIncidentController from "./IControllers/IIncidentController";
import IIncidentService from "../services/IServices/IIncidentService";
import IIncidentDTO from "../dto/IIncidentDTO";

@Service()
export default class IncidentController implements IIncidentController {

    constructor(
        @Inject(config.services.incident.name)
        private incidentServiceInstance: IIncidentService
    ) {
    }

    public async createIncident(req: Request, res: Response, next: NextFunction) {
        try {
            const dto = req.body as IIncidentDTO;

            const incidentOrError = await this.incidentServiceInstance.createIncident(dto);

            if (incidentOrError.isFailure) {
                return res.status(400).json({ error: incidentOrError.errorValue() });
            }

            return res.status(201).json(incidentOrError.getValue());

        } catch (e) {
            return next(e);
        }
    }

    public async getIncidents(req: Request, res: Response, next: NextFunction) {
        try {
            const filters = {
                severity: req.query.severity as string,
                status: req.query.status as string,
                vveId: req.query.vveId as string,
                startDate: req.query.startDate as string, 
                endDate: req.query.endDate as string      
            };

            const result = await this.incidentServiceInstance.getIncidents(filters);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }

    public async addVVEToIncident(req: Request, res: Response, next: NextFunction) {
        try {
            const dto = req.body as IIncidentDTO;

            dto.domainId = req.params.id;

            const result = await this.incidentServiceInstance.updateIncident(dto);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }
    public async deleteIncident(req: Request, res: Response, next: NextFunction) {
        try {
            const { id, vveId } = req.params;
            const result = await this.incidentServiceInstance.removeVVEFromIncident(id, vveId);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }

    public async resolveIncident(req: Request, res: Response, next: NextFunction) {
        try {
            const domainId = req.params.id;
            const { endTime } = req.body;

            if (!endTime) {
                return res.status(400).json({ error: "End time is required to resolve incident" });
            }

            const result = await this.incidentServiceInstance.resolveIncident(
                domainId,
                new Date(endTime)
            );

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());

        } catch (e) {
            return next(e);
        }
    }
}