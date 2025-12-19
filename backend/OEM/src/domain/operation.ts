import { Entity } from "../core/domain/Entity";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";

import { OperationId } from "./operationID";
import IOperationDTO from "../dto/IOperationDTO";

interface OperationProps {
  vesselName: string;
  dock: string;
  startTime: number;
  endTime: number;
  cranesUsed: number;
  
}

export class Operation extends Entity<OperationProps> {

  get id(): UniqueEntityID {
    return this._id;
  }

  get operationId(): OperationId {
    return new OperationId(this.id.toValue());
  }

  get vesselName(): string {
    return this.props.vesselName;
  }

  get dock(): string {
    return this.props.dock;
  }

  get startTime(): number {
    return this.props.startTime;
  }

  get endTime(): number {
    return this.props.endTime;
  }

  get cranesUsed(): number {
    return this.props.cranesUsed;
  }

  private constructor(props: OperationProps, id?: UniqueEntityID) {
    super(props, id);
  }

  public static create(
    dto: IOperationDTO,
    id?: UniqueEntityID
  ): Result<Operation> {

    const { vesselName, dock, startTime, endTime, cranesUsed } = dto;

    if (!vesselName || vesselName.length === 0) {
      return Result.fail<Operation>("Operation must have a vessel name");
    }

    if (!dock || dock.length === 0) {
      return Result.fail<Operation>("Operation must have a dock");
    }

    if (startTime < 0 || endTime <= startTime) {
      return Result.fail<Operation>("Invalid operation time window");
    }

    if (cranesUsed <= 0) {
      return Result.fail<Operation>("Operation must use at least one crane");
    }

    const operation = new Operation(
      {
        vesselName,
        dock,
        startTime,
        endTime,
        cranesUsed
      },
      id
    );

    return Result.ok<Operation>(operation);
  }
}
