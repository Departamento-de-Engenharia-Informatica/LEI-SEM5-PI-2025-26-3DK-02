import { Service, Inject } from "typedi";
import config from "../../config";
import { Result } from "../core/logic/Result";

import IComplementaryTaskCategoryService from "./IServices/IComplementaryTaskCategoryService";
import IComplementaryTaskCategoryDTO from "../dto/IComplementaryTaskCategoryDTO";

import { ComplementaryTaskCategory } from "../domain/complementaryTaskCategory";
import { ComplementaryTaskCategoryMap } from "../mappers/ComplementaryTaskCategoryMap";
import IComplementaryTaskCategoryRepo from "../services/IRepos/IComplementaryTaskCategoryRepo";

@Service()
export default class ComplementaryTaskCategoryService implements IComplementaryTaskCategoryService {

    constructor(
        @Inject(config.repos.complementaryTaskCategory.name) private categoryRepo: IComplementaryTaskCategoryRepo
    ) {}

    public async createCategory(dto: IComplementaryTaskCategoryDTO): Promise<Result<IComplementaryTaskCategoryDTO>> {
        try {
            // 1. Validar o formato do código (3 letras + 3 números)
            const codeRegex = /^[A-Z]{3}\d{3}$/;
            if (!codeRegex.test(dto.code)) {
                return Result.fail<IComplementaryTaskCategoryDTO>(
                    "Invalid code format. It must be 3 uppercase letters followed by 3 numbers (e.g., CTC001)."
                );
            }

            // 2. Verificar se já existe uma categoria com o mesmo código
            const exists = await this.categoryRepo.findByCode(dto.code);
            if (exists) {
                return Result.fail<IComplementaryTaskCategoryDTO>(`Category with code ${dto.code} already exists.`);
            }

            // 3. Criar entidade de domínio
            const categoryOrError = ComplementaryTaskCategory.create(dto);

            if (categoryOrError.isFailure) {
                return Result.fail<IComplementaryTaskCategoryDTO>(categoryOrError.errorValue());
            }

            const category = categoryOrError.getValue();

            // 4. Persistir
            await this.categoryRepo.save(category);

            // 5. Retornar DTO
            return Result.ok<IComplementaryTaskCategoryDTO>(
                ComplementaryTaskCategoryMap.toDTO(category)
            );

        } catch (error: any) {
            return Result.fail<IComplementaryTaskCategoryDTO>(`Failed to create category: ${error.message}`);
        }
    }

    public async updateCategory(dto: IComplementaryTaskCategoryDTO): Promise<Result<IComplementaryTaskCategoryDTO>> {
        try {
            if (!dto.id) {
                return Result.fail<IComplementaryTaskCategoryDTO>("Category ID is required for update.");
            }

            const category = await this.categoryRepo.findByDomainId(dto.id);

            if (!category) {
                return Result.fail<IComplementaryTaskCategoryDTO>("Category not found.");
            }

            category.name = dto.name;
            category.description = dto.description;
            category.defaultDuration = dto.defaultDuration;
            category.expectedImpact = dto.expectedImpact;

            await this.categoryRepo.save(category);

            return Result.ok<IComplementaryTaskCategoryDTO>(
                ComplementaryTaskCategoryMap.toDTO(category)
            );

        } catch (error: any) {
            return Result.fail<IComplementaryTaskCategoryDTO>(`Failed to update category: ${error.message}`);
        }
    }

    public async getCategoryById(id: string): Promise<Result<IComplementaryTaskCategoryDTO>> {
        try {
            const category = await this.categoryRepo.findByDomainId(id);

            if (!category) {
                return Result.fail<IComplementaryTaskCategoryDTO>(`Category not found for ID: ${id}`);
            }

            const dto = ComplementaryTaskCategoryMap.toDTO(category);
            return Result.ok<IComplementaryTaskCategoryDTO>(dto);
        } catch (error: any) {
            return Result.fail<IComplementaryTaskCategoryDTO>(`Error retrieving category: ${error.message}`);
        }
    }

    public async getAllCategories(): Promise<Result<IComplementaryTaskCategoryDTO[]>> {
        try {
            const categories = await this.categoryRepo.findAll();
            const dtos = categories.map(cat => ComplementaryTaskCategoryMap.toDTO(cat));
            return Result.ok<IComplementaryTaskCategoryDTO[]>(dtos);
        } catch (error: any) {
            return Result.fail<IComplementaryTaskCategoryDTO[]>(error.message);
        }
    }

    public async getCategoryByCode(code: string): Promise<Result<IComplementaryTaskCategoryDTO>> {
        const category = await this.categoryRepo.findByCode(code);

        if (!category) {
            return Result.fail<IComplementaryTaskCategoryDTO>(`Category not found for code: ${code}`);
        }

        return Result.ok<IComplementaryTaskCategoryDTO>(ComplementaryTaskCategoryMap.toDTO(category));
    }

    public async searchCategoriesByName(name: string): Promise<Result<IComplementaryTaskCategoryDTO[]>> {
        const categories = await this.categoryRepo.findByName(name);
        const dtos = categories.map(cat => ComplementaryTaskCategoryMap.toDTO(cat));
        return Result.ok<IComplementaryTaskCategoryDTO[]>(dtos);
    }
}