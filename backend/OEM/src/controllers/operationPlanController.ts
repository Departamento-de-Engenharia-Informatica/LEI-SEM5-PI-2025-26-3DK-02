import { Request, Response, NextFunction } from "express";
import { Inject, Service } from "typedi";

import IOperationPlanController from "./IControllers/IOperationPlanController";
import IOperationPlanService from "../services/IServices/IOperationPlanService";
import IOperationPlanDTO from "../dto/IOperationPlanDTO";

@Service()
export default class OperationPlanController
  implements IOperationPlanController {

  constructor(
    @Inject("OperationPlanService")
    private operationPlanService: IOperationPlanService
  ) {}

  public async createOperationPlan(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const dto = req.body as IOperationPlanDTO;
      const createdBy = req.body.createdBy ?? "system";

      const result =
        await this.operationPlanService.createOperationPlan(dto, createdBy);

      if (result.isFailure) {
        return res.status(400).json({ error: result.errorValue() });
      }

      return res.status(201).json(result.getValue());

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
      const result = await this.operationPlanService.getAll();

      if (result.isFailure) {
        return res.status(400).json({ error: result.errorValue() });
      }

      return res.status(200).json(result.getValue());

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
      const { date } = req.params;

      const result =
        await this.operationPlanService.getByDate(date);

      if (result.isFailure) {
        return res.status(400).json({ error: result.errorValue() });
      }

      return res.status(200).json(result.getValue());

    } catch (e) {
      return next(e);
    }
  }
}
