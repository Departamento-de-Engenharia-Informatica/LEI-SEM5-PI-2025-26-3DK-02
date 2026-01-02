import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from "../../config";

import IComplementaryTaskCategoryController from "./IControllers/IComplementaryTaskCategoryController";
import IComplementaryTaskCategoryService from '../services/IServices/IComplementaryTaskCategoryService';
import IComplementaryTaskCategoryDTO from '../dto/IComplementaryTaskCategoryDTO';

@Service()
export default class ComplementaryTaskCategoryController implements IComplementaryTaskCategoryController {
    constructor(
        @Inject(config.services.complementaryTaskCategory.name) private categoryServiceInstance: IComplementaryTaskCategoryService
    ) {}

    public async createCategory(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await this.categoryServiceInstance.createCategory(req.body as IComplementaryTaskCategoryDTO);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            const categoryDTO = result.getValue();
            return res.status(201).json(categoryDTO);
        } catch (e) {
            return next(e);
        }
    }

    public async updateCategory(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await this.categoryServiceInstance.updateCategory(req.body as IComplementaryTaskCategoryDTO);

            if (result.isFailure) {
                return res.status(404).json({ error: result.errorValue() });
            }

            const categoryDTO = result.getValue();
            return res.status(200).json(categoryDTO);
        } catch (e) {
            return next(e);
        }
    }

    public async getCategoryById(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id;
            const result = await this.categoryServiceInstance.getCategoryById(id);

            if (result.isFailure) {
                return res.status(404).json({ error: result.errorValue() });
            }

            const categoryDTO = result.getValue();
            return res.status(200).json(categoryDTO);
        } catch (e) {
            return next(e);
        }
    }

    public async getAllCategories(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await this.categoryServiceInstance.getAllCategories();

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }

    public async getCategoryByCode(req: Request, res: Response, next: NextFunction) {
        try {
            const code = req.params.code;
            const result = await this.categoryServiceInstance.getCategoryByCode(code);

            if (result.isFailure) {
                return res.status(404).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }

    public async searchByName(req: Request, res: Response, next: NextFunction) {
        try {
            const name = req.query.name as string;
            const result = await this.categoryServiceInstance.searchCategoriesByName(name);

            if (result.isFailure) {
                return res.status(400).json({ error: result.errorValue() });
            }

            return res.status(200).json(result.getValue());
        } catch (e) {
            return next(e);
        }
    }
}