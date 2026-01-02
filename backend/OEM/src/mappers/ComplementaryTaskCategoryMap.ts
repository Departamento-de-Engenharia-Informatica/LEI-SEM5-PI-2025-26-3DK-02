import { Mapper } from "../core/infra/Mapper";
import { ComplementaryTaskCategory } from "../domain/complementaryTaskCategory";
import IComplementaryTaskCategoryDTO from "../dto/IComplementaryTaskCategoryDTO";
import { IComplementaryTaskCategoryPersistence } from "../dataschema/IComplementaryTaskCategoryPersistence";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

export class ComplementaryTaskCategoryMap extends Mapper<ComplementaryTaskCategory> {

    // Converte a Entidade para DTO
    public static toDTO(category: ComplementaryTaskCategory): IComplementaryTaskCategoryDTO {
        return {
            id: category.id.toString(),
            code: category.code,
            name: category.name,
            description: category.description,
            defaultDuration: category.defaultDuration,
            expectedImpact: category.expectedImpact
        };
    }

    // Converte os dados da Base de Dados para a Entidade de Domínio
    public static toDomain(raw: any | IComplementaryTaskCategoryPersistence): ComplementaryTaskCategory {
        const categoryOrError = ComplementaryTaskCategory.create(
            {
                code: raw.code,
                name: raw.name,
                description: raw.description,
                defaultDuration: raw.defaultDuration,
                expectedImpact: raw.expectedImpact
            },
            new UniqueEntityID(raw.domainId)
        );

        categoryOrError.isFailure ? console.log(categoryOrError.error) : '';

        return categoryOrError.isSuccess ? categoryOrError.getValue() : null;
    }

    // Converte a Entidade para o formato da Base de Dados
    public static toPersistence(category: ComplementaryTaskCategory): IComplementaryTaskCategoryPersistence {
        return {
            domainId: category.id.toString(),
            code: category.code,
            name: category.name,
            description: category.description,
            defaultDuration: category.defaultDuration,
            expectedImpact: category.expectedImpact
        };
    }
}