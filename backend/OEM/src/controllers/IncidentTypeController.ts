// src/controllers/incidentTypeController.ts
import { Request, Response, NextFunction } from "express";
import { Inject, Service } from "typedi";
import config from "../../config";

import IIncidentTypeController from "./IControllers/IIncidentTypeController";
import IIncidentTypeService from "../services/IServices/IIncidentTypeService";
import IIncidentTypeDTO from "../dto/IIncidentTypeDTO";

@Service()
export default class IncidentTypeController implements IIncidentTypeController {

    constructor(
        @Inject(config.services.incidentType.name)
        private incidentTypeServiceInstance: IIncidentTypeService
    ) {}

    public async createIncidentType(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const dto = req.body as IIncidentTypeDTO;
            const createdBy = req.body.createdBy || "system";

            const result = await this.incidentTypeServiceInstance.createIncidentType(dto, createdBy);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(201).json(result.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' }); // ← ADICIONAR
        }
    }

    public async updateIncidentType(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const id = req.params.id;
            const updates = req.body;

            const result = await this.incidentTypeServiceInstance.updateIncidentType(id, updates);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' }); // ← ADICIONAR
        }
    }

    public async getIncidentTypeById(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const id = req.params.id;

            const result = await this.incidentTypeServiceInstance.getIncidentTypeById(id);

            if (result.isFailure) {
                return res.status(404).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' }); // ← ADICIONAR
        }
    }

    public async getAllIncidentTypes(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const result = await this.incidentTypeServiceInstance.getAllIncidentTypes();

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' }); // ← ADICIONAR
        }
    }

    public async getIncidentTypesByParent(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const parentId = req.params.parentId;

            const result = await this.incidentTypeServiceInstance.getIncidentTypesByParent(parentId);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' }); // ← ADICIONAR
        }
    }

    public async getRootIncidentTypes(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const result = await this.incidentTypeServiceInstance.getRootIncidentTypes();

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' }); // ← ADICIONAR
        }
    }

    public async getHierarchy(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const result = await this.incidentTypeServiceInstance.getHierarchy();
            return res.status(200).json(result.getValue());
        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    public async deactivateIncidentType(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const id = req.params.id;

            const result = await this.incidentTypeServiceInstance.deactivateIncidentType(id);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(204).send();

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' }); // ← ADICIONAR
        }
    }
}