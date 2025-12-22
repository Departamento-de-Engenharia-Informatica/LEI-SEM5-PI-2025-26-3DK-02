import { Request, Response, NextFunction } from "express";

export default interface IOperationPlanController {

  createOperationPlan(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void>;

  getAll(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void>;

  getByDate(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void>;
  
  updateOperationPlan(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void>;

  getResourceUtilization(
      req: Request,
      res: Response,
      next: NextFunction
  ): Promise<void>;

}
