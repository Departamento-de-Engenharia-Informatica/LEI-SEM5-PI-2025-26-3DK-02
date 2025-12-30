import { Request, Response, NextFunction } from "express";

export default interface IVVEController {
    createVVE(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    getVVEByVvnId(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    getAllVVEs(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    updateVVE(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    updateBerthAndDock(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
}