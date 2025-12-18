import { AggregateRoot } from "../core/domain/AggregateRoot";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";

import { OperationPlanId } from "./operationPlanId";
import { Operation } from "./operation";

import IOperationPlanDTO from "../dto/IOperationPlanDTO";

interface OperationPlanProps {
  date: string;
  algorithm: string;
  totalDelay: number;
  operations: Operation[];
  createdAt: Date;
  createdBy: string;
}

export class OperationPlan extends AggregateRoot<OperationPlanProps> {

  get id(): UniqueEntityID {
    return this._id;
  }

  get operationPlanId(): OperationPlanId {
    return new OperationPlanId(this.id.toValue());
  }

  get date(): string {
    return this.props.date;
  }

  get algorithm(): string {
    return this.props.algorithm;
  }

  get totalDelay(): number {
    return this.props.totalDelay;
  }

  get operations(): Operation[] {
    return this.props.operations;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get createdBy(): string {
    return this.props.createdBy;
  }

  private constructor(props: OperationPlanProps, id?: UniqueEntityID) {
    super(props, id);
  }

  public static create(
    dto: IOperationPlanDTO,
    createdBy: string,
    id?: UniqueEntityID
  ): Result<OperationPlan> {

    if (!dto.date) {
      return Result.fail<OperationPlan>("OperationPlan must have a date");
    }

    if (!dto.algorithm) {
      return Result.fail<OperationPlan>("OperationPlan must have an algorithm");
    }

    if (dto.totalDelay === undefined || dto.totalDelay < 0) {
      return Result.fail<OperationPlan>("OperationPlan must have a valid totalDelay");
    }

    if (!dto.operations || dto.operations.length === 0) {
      return Result.fail<OperationPlan>("OperationPlan must contain operations");
    }

    const operationsOrError = dto.operations.map(op =>
      Operation.create(op)
    );

    const hasError = operationsOrError.find(o => o.isFailure);
    if (hasError) {
      return Result.fail<OperationPlan>("Invalid operation in plan");
    }

    const operations = operationsOrError.map(o => o.getValue());

    const plan = new OperationPlan(
      {
        date: dto.date,
        algorithm: dto.algorithm,
        totalDelay: dto.totalDelay,
        operations,
        createdAt: new Date(),
        createdBy
      },
      id
    );

    return Result.ok<OperationPlan>(plan);
  }
}
