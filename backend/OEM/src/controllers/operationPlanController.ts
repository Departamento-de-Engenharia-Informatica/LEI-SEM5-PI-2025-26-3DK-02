import { Request, Response, NextFunction } from "express";
import { Inject, Service } from "typedi";
import config from "../../config";

import IOperationPlanController from "./IControllers/IOperationPlanController";
import IOperationPlanService from "../services/IServices/IOperationPlanService";
import IOperationPlanDTO from "../dto/IOperationPlanDTO";


@Service()
export default class OperationPlanController
  implements IOperationPlanController {

  constructor(
    @Inject(config.services.operationPlan.name)
    private operationPlanServiceInstance: IOperationPlanService
  ) {}

  public async createOperationPlan(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const dto = req.body as IOperationPlanDTO;
      const createdBy = req.body.createdBy ?? "system";

      const planOrError =
        await this.operationPlanServiceInstance.createOperationPlan(
          dto,
          createdBy
        );

      if (planOrError.isFailure) {
        return res.status(400).send();
      }

      return res.status(201).json(planOrError.getValue());

    } catch (e) {
      return next(e);
    }
  }

    public async updateOperationPlan(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const planId = req.params.id; 
            const dto = req.body as IOperationPlanDTO;
            const updatedBy = dto.updatedBy ?? "system";
            const changeReason = dto.changeReason;

            // Validação: motivo obrigatório
            if (!changeReason || changeReason.trim() === "") {
                return res.status(400).json({
                    error: "Change reason is required"
                });
            }

            const fieldsToUpdate: Partial<IOperationPlanDTO> = {};
            if (dto.date !== undefined) fieldsToUpdate.date = dto.date;
            if (dto.algorithm !== undefined) fieldsToUpdate.algorithm = dto.algorithm;
            if (dto.totalDelay !== undefined) fieldsToUpdate.totalDelay = dto.totalDelay;
            if (dto.operations !== undefined) fieldsToUpdate.operations = dto.operations;

            // Validação: pelo menos um campo para atualizar
            if (Object.keys(fieldsToUpdate).length === 0) {
                return res.status(400).json({
                    error: "No fields to update"
                });
            }

            // Prepara dados de auditoria
            const auditData = {
                timestamp: Date.now(),
                updatedBy,
                changeReason,
                fieldsChanged: Object.keys(fieldsToUpdate)
            };

            const resultOrError = await this.operationPlanServiceInstance
                .updateOperationPlan(planId, fieldsToUpdate, auditData); 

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
  
  public async getAll(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const plansOrError =
        await this.operationPlanServiceInstance.getAll();

      if (plansOrError.isFailure) {
        return res.status(400).send();
      }

      return res.status(200).json(plansOrError.getValue());

    } catch (e) {
      return next(e);
    }
  }

 

  public async getByDate(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const plansOrError =
        await this.operationPlanServiceInstance.getByDate(req.params.date);

      if (plansOrError.isFailure) {
        return res.status(400).send();
      }

      return res.status(200).json(plansOrError.getValue());

    } catch (e) {
      return next(e);
    }
  }

    public async getResourceAllocationSummary(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const { resourceType, resourceId, startDate, endDate } = req.query;

            if (!resourceType || !resourceId || !startDate || !endDate) {
                return res.status(400).json({
                    error: "resourceType, resourceId, startDate and endDate are required"
                });
            }

            const resultOrError =
                await this.operationPlanServiceInstance.getResourceAllocationSummary(
                    resourceType as string,
                    resourceId as string,
                    startDate as string,
                    endDate as string
                );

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
