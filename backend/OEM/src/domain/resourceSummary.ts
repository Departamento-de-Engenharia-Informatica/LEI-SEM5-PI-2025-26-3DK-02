import { UniqueEntityID } from '../core/domain/UniqueEntityID';
import { Result } from '../core/logic/Result';

interface ResourceSummaryProps {
    resourceType: string;
    resourceId: string;
    totalAllocatedTime: number;
    numberOfOperations: number;
    startDate?: Date;
    endDate?: Date;
}

export class ResourceSummary {
    private props: ResourceSummaryProps;

    private constructor(props: ResourceSummaryProps) {
        this.props = props;
    }

    get resourceType(): string {
        return this.props.resourceType;
    }

    get resourceId(): string {
        return this.props.resourceId;
    }

    get totalAllocatedTime(): number {
        return this.props.totalAllocatedTime;
    }

    get numberOfOperations(): number {
        return this.props.numberOfOperations;
    }

    get startDate(): Date | undefined {
        return this.props.startDate;
    }

    get endDate(): Date | undefined {
        return this.props.endDate;
    }

    public static create(props: ResourceSummaryProps): Result<ResourceSummary> {
        if (!props.resourceType || props.resourceType.trim().length === 0) {
            return Result.fail<ResourceSummary>('Resource type is required');
        }

        if (!props.resourceId || props.resourceId.trim().length === 0) {
            return Result.fail<ResourceSummary>('Resource ID is required');
        }

        if (props.totalAllocatedTime < 0) {
            return Result.fail<ResourceSummary>('Total allocated time cannot be negative');
        }

        if (props.numberOfOperations < 0) {
            return Result.fail<ResourceSummary>('Number of operations cannot be negative');
        }

        return Result.ok<ResourceSummary>(new ResourceSummary(props));
    }

    public getAverageTimePerOperation(): number {
        return this.numberOfOperations > 0
            ? this.totalAllocatedTime / this.numberOfOperations
            : 0;
    }

    public hasActivity(): boolean {
        return this.numberOfOperations > 0;
    }
}