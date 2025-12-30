import { Request, Response, NextFunction } from "express";
import { Inject, Service } from "typedi";
import config from "../../config";

import IVVEController from "./IControllers/IVVEController";
import IVVEService from "../services/IServices/IVVEService";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";
import { ParamsDictionary } from "express-serve-static-core";
import { ParsedQs } from "qs";

@Service()
export default class VesselVisitExecutionController implements IVVEController {

    constructor(
        @Inject(config.services.vve.name)
        private vveServiceInstance: IVVEService
    ) {
    }

    public async createVVE(req: Request, res: Response, next: NextFunction) {
        try {
            // O DTO vem no corpo do pedido (vvnId, vesselIdentifier, actualArrivalTime)
            const dto = req.body as IVVEDTO;

            const vveOrError = await this.vveServiceInstance.createVVE(dto);

            if (vveOrError.isFailure) {
                // Seguindo o seu padrão de retornar 400 em caso de falha de negócio
                return res.status(400).json({ error: vveOrError.errorValue() });
            }

            // Retorna 201 Created para sucesso na criação
            return res.status(201).json(vveOrError.getValue());

        } catch (e) {
            return next(e);
        }
    }

    public async getAllVVEs(req: Request, res: Response, next: NextFunction) {
        try {
            const vvesOrError = await this.vveServiceInstance.getAllVves();

            if (vvesOrError.isFailure) {
                return res.status(400).send();
            }

            return res.status(200).json(vvesOrError.getValue());

        } catch (e) {
            return next(e);
        }
    }

    public async getVVEByVvnId(req: Request, res: Response, next: NextFunction) {
        try {
            const vvnId = req.params.vvnId;

            const vveOrError = await this.vveServiceInstance.getVVEByVvnId(vvnId);

            if (vveOrError.isFailure) {
                return res.status(404).json({ error: vveOrError.errorValue() });
            }

            return res.status(200).json(vveOrError.getValue());

        } catch (e) {
            return next(e);
        }
    }

    public async updateVVE(req: Request, res: Response, next: NextFunction) {
        try {
            // O DTO completo vem no corpo do pedido
            const dto = req.body as IVVEDTO;

            // O operatorId pode vir do header, auth token, ou body
            const operatorId = req.headers["x-operator-id"] as string;
            if (!operatorId) {
                return res.status(400).json({ error: "Operator ID is required" });
            }

            // Chamar o service
            const result = await this.vveServiceInstance.updateVVE(dto, operatorId);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            // Retornar o DTO atualizado
            return res.status(200).json(result.getValue());

        } catch (error) {
            return next(error);
        }
    }

    
    // 4.1.8 — Update actual berth time and dock used

    public async updateBerthAndDock(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const { vveId } = req.params;
            const { actualBerthTime, actualDockId } = req.body;

            const operatorId = req.headers["x-operator-id"] as string;
            if (!operatorId) {
                return res.status(400).json({
                    error: "Operator ID is required"
                });
            }

            if (!actualBerthTime || !actualDockId) {
                return res.status(400).json({
                    error: "actualBerthTime and actualDockId are required"
                });
            }

            const result =
                await this.vveServiceInstance.updateBerthAndDock(
                    vveId,
                    actualBerthTime,
                    actualDockId,
                    operatorId
                );

            if (result.isFailure) {
                return res.status(400).json({
                    error: result.errorValue()
                });
            }

            return res.status(200).json(result.getValue());

        } catch (error) {
            return next(error);
        }
    }


}