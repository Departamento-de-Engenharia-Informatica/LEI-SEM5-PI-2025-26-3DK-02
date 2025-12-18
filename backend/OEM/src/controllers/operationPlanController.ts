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
}
