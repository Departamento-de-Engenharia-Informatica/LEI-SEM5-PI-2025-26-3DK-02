import { Request, Response, NextFunction } from "express";
import { Inject, Service } from "typedi";
import config from "../../config";

import IOperationController from "./IControllers/IOperationController";
import IOperationService from "../services/IServices/IOperationService";
import IOperationDTO from "../dto/IOperationDTO";

@Service()
export default class OperationController implements IOperationController {

    constructor(
        @Inject(config.services.operation.name)
        private operationServiceInstance: IOperationService
    ) {}

    public async updateOperation(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const dto = req.body as IOperationDTO;
            const updatedBy = dto.updatedBy ?? "system";
            const changeReason = dto.changeReason;

            // Validação: motivo obrigatório
            if (!changeReason || changeReason.trim() === "") {
                return res.status(400).json({
                    error: "Change reason is required"
                });
            }

            // Extrai campos a atualizar
            const fieldsToUpdate: Partial<IOperationDTO> = {};
            if (dto.vesselName !== undefined) fieldsToUpdate.vesselName = dto.vesselName;
            if (dto.dock !== undefined) fieldsToUpdate.dock = dto.dock;
            if (dto.startTime !== undefined) fieldsToUpdate.startTime = dto.startTime;
            if (dto.endTime !== undefined) fieldsToUpdate.endTime = dto.endTime;
            if (dto.cranesUsed !== undefined) fieldsToUpdate.cranesUsed = dto.cranesUsed;

            
            if (Object.keys(fieldsToUpdate).length === 0) {
                return res.status(400).json({
                    error: "No fields to update"
                });
            }

            
            const auditData = {
                timestamp: Date.now(),
                updatedBy,
                changeReason,
                fieldsChanged: Object.keys(fieldsToUpdate)
            };

            const resultOrError = await this.operationServiceInstance
                .updateOperation(dto.id, fieldsToUpdate, auditData);

            if (resultOrError.isFailure) {
                return res.status(400).json({
                    error: resultOrError.errorValue()
                });
            }

            return res.status(200).json(resultOrError.getValue());

        } catch (e) {
            return next(e);
        }
    }
}