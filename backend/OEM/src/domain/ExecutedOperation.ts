// src/domain/executedOperation.ts
import { Entity } from "../core/domain/Entity";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";
import { ExecutedOperationId } from "./ExecutedOperationId";
import IExecutedOperationDTO from "../dto/IExecutedOperationDTO";

export type OperationStatus = "planned" | "started" | "completed" | "delayed";

interface ExecutedOperationProps {
    plannedOperationId: string;
    dock: string;
    vesselName: string;
    plannedStartTime: number;
    plannedEndTime: number;
    actualStartTime?: number;
    actualEndTime?: number;
    cranesUsed: number;
    status: OperationStatus;
    executedBy?: string;
    timestamp: Date;
}

export class ExecutedOperation extends Entity<ExecutedOperationProps> {

    get id(): UniqueEntityID {
        return this._id;
    }

    get executedOperationId(): ExecutedOperationId {
        return new ExecutedOperationId(this.id);
    }

    get plannedOperationId(): string {
        return this.props.plannedOperationId;
    }

    get dock(): string {
        return this.props.dock;
    }

    get vesselName(): string {
        return this.props.vesselName;
    }

    get plannedStartTime(): number {
        return this.props.plannedStartTime;
    }

    get plannedEndTime(): number {
        return this.props.plannedEndTime;
    }

    get actualStartTime(): number | undefined {
        return this.props.actualStartTime;
    }

    get actualEndTime(): number | undefined {
        return this.props.actualEndTime;
    }

    get cranesUsed(): number {
        return this.props.cranesUsed;
    }

    get status(): OperationStatus {
        return this.props.status;
    }

    get executedBy(): string | undefined {
        return this.props.executedBy;
    }

    get timestamp(): Date {
        return this.props.timestamp;
    }

    // Verifica se a operação está atrasada
    get isDelayed(): boolean {
        if (!this.props.actualStartTime) return false;
        return this.props.actualStartTime > this.props.plannedStartTime;
    }

    // Calcula o delay em horas
    get delayHours(): number {
        if (!this.props.actualStartTime) return 0;
        return Math.max(0, this.props.actualStartTime - this.props.plannedStartTime);
    }

    private constructor(props: ExecutedOperationProps, id?: UniqueEntityID) {
        super(props, id);
    }

    // Marcar como iniciada
    public markAsStarted(
        actualStartTime: number,
        operatorId: string,
        cranesUsed?: number
    ): Result<void> {
        if (this.props.status === "completed") {
            return Result.fail("Cannot start a completed operation");
        }

        this.props.actualStartTime = actualStartTime;
        this.props.status = actualStartTime > this.props.plannedStartTime ? "delayed" : "started";
        this.props.executedBy = operatorId;
        this.props.timestamp = new Date();

        if (cranesUsed !== undefined) {
            this.props.cranesUsed = cranesUsed;
        }

        return Result.ok();
    }

    // Marcar como completada
    public markAsCompleted(
        actualEndTime: number,
        operatorId: string,
        cranesUsed?: number
    ): Result<void> {
        if (!this.props.actualStartTime) {
            return Result.fail("Cannot complete operation that hasn't started");
        }

        if (actualEndTime <= this.props.actualStartTime) {
            return Result.fail("End time must be after start time");
        }

        this.props.actualEndTime = actualEndTime;
        this.props.status = "completed";
        this.props.executedBy = operatorId;
        this.props.timestamp = new Date();

        if (cranesUsed !== undefined) {
            this.props.cranesUsed = cranesUsed;
        }

        return Result.ok();
    }

    // Atualizar detalhes da operação
    public updateDetails(
        updates: {
            actualStartTime?: number;
            actualEndTime?: number;
            cranesUsed?: number;
        },
        operatorId: string
    ): Result<void> {
        if (updates.actualStartTime !== undefined) {
            this.props.actualStartTime = updates.actualStartTime;

            // Recalcular status baseado no novo startTime
            if (this.props.actualEndTime) {
                this.props.status = "completed";
            } else {
                this.props.status = updates.actualStartTime > this.props.plannedStartTime ? "delayed" : "started";
            }
        }

        if (updates.actualEndTime !== undefined) {
            if (!this.props.actualStartTime) {
                return Result.fail("Cannot set end time without start time");
            }
            if (updates.actualEndTime <= this.props.actualStartTime) {
                return Result.fail("End time must be after start time");
            }
            this.props.actualEndTime = updates.actualEndTime;
            this.props.status = "completed";
        }

        if (updates.cranesUsed !== undefined) {
            if (updates.cranesUsed <= 0) {
                return Result.fail("Cranes used must be greater than 0");
            }
            this.props.cranesUsed = updates.cranesUsed;
        }

        this.props.executedBy = operatorId;
        this.props.timestamp = new Date();

        return Result.ok();
    }

    public static create(
        dto: IExecutedOperationDTO,
        id?: UniqueEntityID
    ): Result<ExecutedOperation> {

        if (!dto.plannedOperationId) {
            return Result.fail<ExecutedOperation>("Executed operation must reference a planned operation");
        }

        if (!dto.dock || dto.dock.length === 0) {
            return Result.fail<ExecutedOperation>("Dock is required");
        }

        if (!dto.vesselName || dto.vesselName.length === 0) {
            return Result.fail<ExecutedOperation>("Vessel name is required");
        }

        if (dto.plannedStartTime < 0 || dto.plannedEndTime <= dto.plannedStartTime) {
            return Result.fail<ExecutedOperation>("Invalid planned time window");
        }

        if (dto.cranesUsed <= 0) {
            return Result.fail<ExecutedOperation>("Cranes used must be greater than 0");
        }

        if (dto.actualStartTime !== undefined && dto.actualEndTime !== undefined) {
            if (dto.actualEndTime <= dto.actualStartTime) {
                return Result.fail<ExecutedOperation>("Actual end time must be after start time");
            }
        }

        const status = dto.status || "planned";

        const operation = new ExecutedOperation(
            {
                plannedOperationId: dto.plannedOperationId,
                dock: dto.dock,
                vesselName: dto.vesselName,
                plannedStartTime: dto.plannedStartTime,
                plannedEndTime: dto.plannedEndTime,
                actualStartTime: dto.actualStartTime,
                actualEndTime: dto.actualEndTime,
                cranesUsed: dto.cranesUsed,
                status,
                executedBy: dto.executedBy,
                timestamp: dto.timestamp ? new Date(dto.timestamp) : new Date()
            },
            id
        );

        return Result.ok<ExecutedOperation>(operation);
    }
}