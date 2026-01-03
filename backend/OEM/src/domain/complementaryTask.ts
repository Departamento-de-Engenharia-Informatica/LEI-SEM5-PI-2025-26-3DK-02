import { Entity } from "../core/domain/Entity";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";
import { ComplementaryTaskId } from "./complementaryTaskId";
import IComplementaryTaskDTO from "../dto/IComplementaryTaskDTO";

interface ComplementaryTaskProps {
    vesselVisitId: string;
    categoryId: string;
    title: string;
    description?: string;
    startTime: string;
    endTime?: string;
    runsInParallel: boolean;
}

export class ComplementaryTask extends Entity<ComplementaryTaskProps> {
    get id(): UniqueEntityID {
        return this._id;
    }

    get complementaryTaskId(): ComplementaryTaskId {
        return new ComplementaryTaskId(this.id.toValue());
    }

    get vesselVisitId(): string {
        return this.props.vesselVisitId;
    }

    get categoryId(): string {
        return this.props.categoryId;
    }

    get title(): string {
        return this.props.title;
    }

    get description(): string | undefined {
        return this.props.description;
    }

    get startTime(): string {
        return this.props.startTime;
    }

    get endTime(): string | undefined {
        return this.props.endTime;
    }

    get runsInParallel(): boolean {
        return this.props.runsInParallel;
    }

    set title(value: string) {
        this.props.title = value;
    }

    set description(value: string | undefined) {
        this.props.description = value;
    }

    set startTime(value: string) {
        this.props.startTime = value;
    }

    set endTime(value: string | undefined) {
        this.props.endTime = value;
    }

    set runsInParallel(value: boolean) {
        this.props.runsInParallel = value;
    }

    // Added setters to allow updates from service layer
    set categoryId(value: string) {
        this.props.categoryId = value;
    }

    set vesselVisitId(value: string) {
        this.props.vesselVisitId = value;
    }

    private constructor(props: ComplementaryTaskProps, id?: UniqueEntityID) {
        super(props, id);
    }

    public static create(dto: IComplementaryTaskDTO, id?: UniqueEntityID): Result<ComplementaryTask> {
        const { vesselVisitId, categoryId, title, description, startTime, endTime, runsInParallel } = dto;

        if (!vesselVisitId) {
            return Result.fail("vesselVisitId is required");
        }
        if (!categoryId) {
            return Result.fail("categoryId is required");
        }
        if (!title) {
            return Result.fail("title is required");
        }
        if (!startTime) {
            return Result.fail("startTime is required");
        }

        const task = new ComplementaryTask({ vesselVisitId, categoryId, title, description, startTime, endTime, runsInParallel: !!runsInParallel }, id);
        return Result.ok(task);
    }

    // Apply DTO fields to this entity (safe single point of mutation)
    public updateFromDTO(dto: IComplementaryTaskDTO): void {
        if (dto.title !== undefined) this.title = dto.title;
        if (dto.description !== undefined) this.description = dto.description;
        if (dto.startTime !== undefined) this.startTime = dto.startTime;
        if (dto.endTime !== undefined) this.endTime = dto.endTime;
        if (dto.runsInParallel !== undefined) this.runsInParallel = !!dto.runsInParallel;
        if (dto.categoryId !== undefined) this.categoryId = dto.categoryId;
        if (dto.vesselVisitId !== undefined) this.vesselVisitId = dto.vesselVisitId;
    }
}
