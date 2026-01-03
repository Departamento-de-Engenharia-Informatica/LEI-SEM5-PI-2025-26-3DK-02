import { Request, Response, NextFunction } from 'express';

export default interface IComplementaryTaskController {
    createTask(req: Request, res: Response, next: NextFunction): Promise<any>;
    updateTask(req: Request, res: Response, next: NextFunction): Promise<any>;
    getTaskById(req: Request, res: Response, next: NextFunction): Promise<any>;
    getAllTasks(req: Request, res: Response, next: NextFunction): Promise<any>;
    getTasksByVvnId(req: Request, res: Response, next: NextFunction): Promise<any>;
    deleteTask(req: Request, res: Response, next: NextFunction): Promise<any>;
}

