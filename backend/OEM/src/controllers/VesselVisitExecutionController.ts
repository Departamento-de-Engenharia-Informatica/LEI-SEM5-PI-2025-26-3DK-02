// VesselVisitExecutionController.ts
import { Request, Response, NextFunction } from "express";
import { Inject, Service } from "typedi";
import config from "../../config";

import IVVEController from "./IControllers/IVVEController";
import IVVEService from "../services/IServices/IVVEService";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";

@Service()
export default class VesselVisitExecutionController implements IVVEController {

    constructor(
        @Inject(config.services.vve.name)
        private vveServiceInstance: IVVEService
    ) {}

    public async createVVE(req: Request, res: Response, next: NextFunction): Promise<Response> {
        try {
            const dto = req.body as IVVEDTO;
            const vveOrError = await this.vveServiceInstance.createVVE(dto);

            if (vveOrError.isFailure) {
                return res.status(400).json({ error: vveOrError.errorValue() });
            }

            return res.status(201).json(vveOrError.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    public async getAllVVEs(req: Request, res: Response, next: NextFunction): Promise<Response> {
        try {
            // If query parameters are present, delegate to queryVves (server-side filtering/pagination)
            const { startDate, endDate, vesselIdentifier, vvnId, status, page, pageSize } = req.query;

            if (this.vveServiceInstance.queryVves && (startDate || endDate || vesselIdentifier || vvnId || status || page || pageSize)) {
                const q = await this.vveServiceInstance.queryVves({
                    startDate: startDate as string | undefined,
                    endDate: endDate as string | undefined,
                    vesselIdentifier: vesselIdentifier as string | undefined,
                    vvnId: vvnId as string | undefined,
                    status: status as string | undefined,
                    page: page ? parseInt(page as string, 10) : undefined,
                    pageSize: pageSize ? parseInt(pageSize as string, 10) : undefined
                });

                if (q.isFailure) return res.status(400).json({ error: q.errorValue() });

                return res.status(200).json(q.getValue());
            }

            const vvesOrError = await this.vveServiceInstance.getAllVves();

            if (vvesOrError.isFailure) {
                return res.status(400).send();
            }

            return res.status(200).json(vvesOrError.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    public async getVVEByVvnId(req: Request, res: Response, next: NextFunction): Promise<Response> {
        try {
            const vvnId = req.params.vvnId;
            const vveOrError = await this.vveServiceInstance.getVVEByVvnId(vvnId);

            if (vveOrError.isFailure) {
                return res.status(404).json({ error: vveOrError.errorValue() });
            }

            return res.status(200).json(vveOrError.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    public async updateVVE(req: Request, res: Response, next: NextFunction): Promise<Response> {
        try {
            const dto = req.body as IVVEDTO;
            const operatorId = req.headers["x-operator-id"] as string;

            if (!operatorId) {
                return res.status(400).json({ error: "Operator ID is required" });
            }

            const result = await this.vveServiceInstance.updateVVE(dto, operatorId);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());

        } catch (error) {
            next(error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    public async updateBerthAndDock(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const { vveId } = req.params;
            const { actualBerthTime, actualDockId } = req.body;
            const operatorId = req.headers['x-operator-id'] as string;

            if (!operatorId) {
                return res.status(400).json({ error: 'Operator ID is required' });
            }

            const result = await this.vveServiceInstance.updateBerthAndDock(
                vveId,
                actualBerthTime,
                actualDockId,
                operatorId
            );

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());
        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    public async startOperation(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const { vveId, operationId } = req.params;
            const { actualStartTime, cranesUsed, operatorId } = req.body;

            if (!operatorId) {
                return res.status(400).json({ error: 'Operator ID is required' });
            }

            if (actualStartTime === undefined) {
                return res.status(400).json({ error: 'Actual start time is required' });
            }

            const result = await this.vveServiceInstance.startOperation(
                vveId,
                operationId,
                actualStartTime,
                operatorId,
                cranesUsed
            );

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    public async completeOperation(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const { vveId, operationId } = req.params;
            const { actualEndTime, cranesUsed, operatorId } = req.body;

            if (!operatorId) {
                return res.status(400).json({ error: 'Operator ID is required' });
            }

            if (actualEndTime === undefined) {
                return res.status(400).json({ error: 'Actual end time is required' });
            }

            const result = await this.vveServiceInstance.completeOperation(
                vveId,
                operationId,
                actualEndTime,
                operatorId,
                cranesUsed
            );

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    public async updateExecutedOperation(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> {
        try {
            const { vveId, operationId } = req.params;
            const { actualStartTime, actualEndTime, cranesUsed, operatorId } = req.body;

            if (!operatorId) {
                return res.status(400).json({ error: 'Operator ID is required' });
            }

            const updates: any = {};
            if (actualStartTime !== undefined) updates.actualStartTime = actualStartTime;
            if (actualEndTime !== undefined) updates.actualEndTime = actualEndTime;
            if (cranesUsed !== undefined) updates.cranesUsed = cranesUsed;

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({ error: 'No fields to update' });
            }

            const result = await this.vveServiceInstance.updateExecutedOperation(
                vveId,
                operationId,
                updates,
                operatorId
            );

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());

        } catch (e) {
            next(e);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
}