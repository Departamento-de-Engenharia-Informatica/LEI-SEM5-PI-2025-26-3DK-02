import { Result } from "../../core/logic/Result";
import IComplementaryTaskCategoryDTO from "../../dto/IComplementaryTaskCategoryDTO";

export default interface IComplementaryTaskCategoryService {
    createCategory(dto: IComplementaryTaskCategoryDTO): Promise<Result<IComplementaryTaskCategoryDTO>>;
    updateCategory(dto: IComplementaryTaskCategoryDTO): Promise<Result<IComplementaryTaskCategoryDTO>>;
    getAllCategories(): Promise<Result<IComplementaryTaskCategoryDTO[]>>;
    getCategoryByCode(code: string): Promise<Result<IComplementaryTaskCategoryDTO>>;
    searchCategoriesByName(name: string): Promise<Result<IComplementaryTaskCategoryDTO[]>>;
    getCategoryById(id: string): Promise<Result<IComplementaryTaskCategoryDTO>>;
}