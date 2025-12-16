import { AggregateRoot } from "../core/domain/AggregateRoot";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";

import { IOperationPlanDTO } from "../dto/IOperationPlanDTO";

interface OperationPlanProps {
  vvnId: string;
  targetDay: Date;
  algorithmUsed: 'EXHAUSTIVE' | 'HEURISTIC' | 'GENETIC';

  totalDelay: number;
  computationTimeMs: number;

  dockPlans: any[];

  status: 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

  createdBy: string;
  createdAt: Date;
}

export class OperationPlan extends AggregateRoot<OperationPlanProps> {

  get id(): UniqueEntityID {
    return this._id;
  }

  get vvnId(): string {
    return this.props.vvnId;
  }

  get targetDay(): Date {
    return this.props.targetDay;
  }

  get algorithmUsed(): string {
    return this.props.algorithmUsed;
  }

  get totalDelay(): number {
    return this.props.totalDelay;
  }

  get computationTimeMs(): number {
    return this.props.computationTimeMs;
  }

  get dockPlans(): any[] {
    return this.props.dockPlans;
  }

  get status(): string {
    return this.props.status;
  }

  get createdBy(): string {
    return this.props.createdBy;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  private constructor(props: OperationPlanProps, id?: UniqueEntityID) {
    super(props, id);
  }

  public static create(
    dto: IOperationPlanDTO,
    createdBy: string,
    id?: UniqueEntityID
  ): Result<OperationPlan> {

    if (!dto.vvnId) {
      return Result.fail("vvnId is required");
    }

    if (!dto.targetDay) {
      return Result.fail("targetDay is required");
    }

    if (!dto.algorithmUsed) {
      return Result.fail("algorithmUsed is required");
    }

    if (!dto.dockPlans || dto.dockPlans.length === 0) {
      return Result.fail("At least one dock plan is required");
    }

    const plan = new OperationPlan(
      {
        vvnId: dto.vvnId,
        targetDay: new Date(dto.targetDay),
        algorithmUsed: dto.algorithmUsed,
        totalDelay: dto.totalDelay,
        computationTimeMs: dto.computationTimeMs,
        dockPlans: dto.dockPlans,
        status: dto.status ?? 'DRAFT',
        createdBy,
        createdAt: new Date()
      },
      id
    );

    return Result.ok(plan);
  }
}
