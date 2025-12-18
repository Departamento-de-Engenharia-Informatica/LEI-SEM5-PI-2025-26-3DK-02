import { Request, Response, NextFunction } from "express";

export default interface IOperationController {
    updateOperation(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response | void>;
}