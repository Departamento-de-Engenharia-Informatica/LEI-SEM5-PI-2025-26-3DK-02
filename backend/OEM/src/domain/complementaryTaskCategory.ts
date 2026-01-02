import { Entity } from "../core/domain/Entity";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";

import { ComplementaryTaskCategoryId } from "./complementaryTaskCategoryId";
import IComplementaryTaskCategoryDTO from "../dto/IComplementaryTaskCategoryDTO";

interface ComplementaryTaskCategoryProps {
    code: string;
    name: string;
    description: string;
    defaultDuration?: string;
    expectedImpact?: string;
}

export class ComplementaryTaskCategory extends Entity<ComplementaryTaskCategoryProps> {

    get id(): UniqueEntityID {
        return this._id;
    }

    get complementaryTaskCategoryId(): ComplementaryTaskCategoryId {
        return new ComplementaryTaskCategoryId(this.id.toValue());
    }

    get code(): string {
        return this.props.code;
    }

    get name(): string {
        return this.props.name;
    }

    get description(): string {
        return this.props.description;
    }

    get defaultDuration(): string | undefined {
        return this.props.defaultDuration;
    }

    get expectedImpact(): string | undefined {
        return this.props.expectedImpact;
    }

    set name(value: string) {
        this.props.name = value;
    }

    set description(value: string) {
        this.props.description = value;
    }

    set defaultDuration(value: string | undefined) {
        this.props.defaultDuration = value;
    }

    set expectedImpact(value: string | undefined) {
        this.props.expectedImpact = value;
    }

    private constructor(props: ComplementaryTaskCategoryProps, id?: UniqueEntityID) {
        super(props, id);
    }

    public static create(
        dto: IComplementaryTaskCategoryDTO,
        id?: UniqueEntityID
    ): Result<ComplementaryTaskCategory> {

        const { code, name, description, defaultDuration, expectedImpact } = dto;

        if (!code || code.length === 0) {
            return Result.fail("Category code is required (e.g., CTC001)");
        }

        if (!name || name.length === 0) {
            return Result.fail("Category name is required");
        }

        if (!description || description.length === 0) {
            return Result.fail("Brief description is required");
        }

        const category = new ComplementaryTaskCategory(
            {
                code,
                name,
                description,
                defaultDuration,
                expectedImpact
            },
            id
        );

        return Result.ok(category);
    }
}