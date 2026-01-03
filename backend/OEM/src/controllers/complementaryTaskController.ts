import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from "../../config";

import IComplementaryTaskController from "./IControllers/IComplementaryTaskController";
import IComplementaryTaskService from '../services/IServices/IComplementaryTaskService';
import IComplementaryTaskDTO from '../dto/IComplementaryTaskDTO';

@Service()
export default class ComplementaryTaskController implements IComplementaryTaskController {
    constructor(
        @Inject(config.services.complementaryTask.name) private taskServiceInstance: IComplementaryTaskService
    ) {}

    public async createTask(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await this.taskServiceInstance.createTask(req.body as IComplementaryTaskDTO);
            if (result.isFailure) return res.status(400).json({ error: result.errorValue() });
            return res.status(201).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }

    public async updateTask(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await this.taskServiceInstance.updateTask(req.body as IComplementaryTaskDTO);
            if (result.isFailure) return res.status(404).json({ error: result.errorValue() });
            return res.status(200).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }

    public async getTaskById(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id;
            const result = await this.taskServiceInstance.getTaskById(id);
            if (result.isFailure) return res.status(404).json({ error: result.errorValue() });
            return res.status(200).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }

    public async getAllTasks(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await this.taskServiceInstance.getAllTasks();
            if (result.isFailure) return res.status(400).json({ error: result.errorValue() });
            return res.status(200).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }

    public async getTasksByVvnId(req: Request, res: Response, next: NextFunction) {
        try {
            const vvnId = req.params.vvnId;
            const result = await this.taskServiceInstance.getTasksByVvnId(vvnId);
            if (result.isFailure) return res.status(400).json({ error: result.errorValue() });
            return res.status(200).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }

    public async deleteTask(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id;
            const result = await this.taskServiceInstance.deleteTask(id);
            if (result.isFailure) return res.status(400).json({ error: result.errorValue() });
            return res.status(204).end();
        } catch (e) {
            return next(e);
        }
    }
}

