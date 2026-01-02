import { Repo } from "../../core/infra/Repo";
import { ComplementaryTaskCategory } from "../../domain/complementaryTaskCategory";
import { ComplementaryTaskCategoryId } from "../../domain/complementaryTaskCategoryId";

export default interface IComplementaryTaskCategoryRepo extends Repo<ComplementaryTaskCategory> {
    save(category: ComplementaryTaskCategory): Promise<ComplementaryTaskCategory>;
    findByDomainId(id: ComplementaryTaskCategoryId | string): Promise<ComplementaryTaskCategory | null>;
    findByCode(code: string): Promise<ComplementaryTaskCategory | null>;
    findByName(name: string): Promise<ComplementaryTaskCategory[]>;
    findAll(): Promise<ComplementaryTaskCategory[]>;
}