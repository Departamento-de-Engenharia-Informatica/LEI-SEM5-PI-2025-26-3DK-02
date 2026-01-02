import { Request, Response, NextFunction } from "express";

export default interface IComplementaryTaskCategoryController {
    createCategory(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    updateCategory(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    getAllCategories(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    getCategoryByCode(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    searchByName(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
    getCategoryById(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
}