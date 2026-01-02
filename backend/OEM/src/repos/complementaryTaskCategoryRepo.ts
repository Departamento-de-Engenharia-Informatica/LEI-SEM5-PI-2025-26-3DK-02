import { Service, Inject } from 'typedi';
import { Model, Document } from 'mongoose';
import IComplementaryTaskCategoryRepo from "../services/IRepos/IComplementaryTaskCategoryRepo";
import { ComplementaryTaskCategory } from "../domain/complementaryTaskCategory";
import { ComplementaryTaskCategoryId } from "../domain/complementaryTaskCategoryId";
import { ComplementaryTaskCategoryMap } from "../mappers/ComplementaryTaskCategoryMap";
import { IComplementaryTaskCategoryPersistence } from "../dataschema/IComplementaryTaskCategoryPersistence";

@Service()
export default class ComplementaryTaskCategoryRepo implements IComplementaryTaskCategoryRepo {

    constructor(
        @Inject('complementaryTaskCategorySchema') private complementaryTaskCategorySchema: Model<IComplementaryTaskCategoryPersistence & Document>,
    ) { }

    private createBaseQuery(): any {
        return {
            where: {},
        }
    }

    public async exists(category: ComplementaryTaskCategory): Promise<boolean> {
        const idX = category.id instanceof ComplementaryTaskCategoryId ? (<ComplementaryTaskCategoryId>category.id).toValue() : category.id;
        const query = { domainId: idX };
        const categoryDocument = await this.complementaryTaskCategorySchema.findOne(query);
        return !!categoryDocument === true;
    }

    public async save(category: ComplementaryTaskCategory): Promise<ComplementaryTaskCategory> {
        const query = { domainId: category.id.toString() };
        const categoryDocument = await this.complementaryTaskCategorySchema.findOne(query);

        try {
            if (categoryDocument === null) {
                const rawCategory: any = ComplementaryTaskCategoryMap.toPersistence(category);
                const categoryCreated = await this.complementaryTaskCategorySchema.create(rawCategory);
                return ComplementaryTaskCategoryMap.toDomain(categoryCreated);
            } else {
                categoryDocument.code = category.code;
                categoryDocument.name = category.name;
                categoryDocument.description = category.description;
                categoryDocument.defaultDuration = category.defaultDuration;
                categoryDocument.expectedImpact = category.expectedImpact;

                await categoryDocument.save();
                return category;
            }
        } catch (err) {
            throw err;
        }
    }

    public async findByDomainId(categoryId: ComplementaryTaskCategoryId | string): Promise<ComplementaryTaskCategory | null> {
        const query = { domainId: categoryId.toString() };
        const categoryRecord = await this.complementaryTaskCategorySchema.findOne(query);

        if (categoryRecord != null) {
            return ComplementaryTaskCategoryMap.toDomain(categoryRecord);
        }
        return null;
    }

    public async findByCode(code: string): Promise<ComplementaryTaskCategory | null> {
        const query = { code: code };
        const categoryRecord = await this.complementaryTaskCategorySchema.findOne(query);

        if (categoryRecord != null) {
            return ComplementaryTaskCategoryMap.toDomain(categoryRecord);
        }
        return null;
    }

    public async findByName(name: string): Promise<ComplementaryTaskCategory[]> {
        const query = { name: { $regex: name, $options: 'i' } };
        const categoryRecords = await this.complementaryTaskCategorySchema.find(query);

        return categoryRecords.map(record => ComplementaryTaskCategoryMap.toDomain(record));
    }

    public async findAll(): Promise<ComplementaryTaskCategory[]> {
        const categoryRecords = await this.complementaryTaskCategorySchema.find();
        return categoryRecords.map(record => ComplementaryTaskCategoryMap.toDomain(record));
    }
}