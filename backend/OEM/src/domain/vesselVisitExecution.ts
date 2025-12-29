// src/domain/vesselVisitExecution.ts
import { Entity } from "../core/domain/Entity";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";

import { VesselVisitExecutionId } from "./vesselVisitExecutionID";
import { ExecutedOperation, OperationStatus } from "./ExecutedOperation";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";

interface VVEProps {
    vvnId: string;
    vesselIdentifier: string;
    actualArrivalTime: Date;
    creatorUserId: string;
    status: string;
    executedOperations: ExecutedOperation[];
}

export class VesselVisitExecution extends Entity<VVEProps> {

    get id(): UniqueEntityID {
        return this._id;
    }

    get vesselVisitExecutionId(): VesselVisitExecutionId {
        return new VesselVisitExecutionId(this.id.toValue());
    }

    get vvnId(): string {
        return this.props.vvnId;
    }

    get vesselIdentifier(): string {
        return this.props.vesselIdentifier;
    }

    get actualArrivalTime(): Date {
        return this.props.actualArrivalTime;
    }

    get creatorUserId(): string {
        return this.props.creatorUserId;
    }

    get status(): string {
        return this.props.status;
    }

    get executedOperations(): ExecutedOperation[] {
        return this.props.executedOperations;
    }

    private constructor(props: VVEProps, id?: UniqueEntityID) {
        super(props, id);
    }

    // Atualizar uma operação específica
    public updateExecutedOperation(
        operationId: string,
        updates: {
            actualStartTime?: number;
            actualEndTime?: number;
            cranesUsed?: number;
        },
        operatorId: string
    ): Result<void> {
        const operation = this.props.executedOperations.find(
            op => op.id.toString() === operationId
        );

        if (!operation) {
            return Result.fail("Operation not found in this VVE");
        }

        const updateResult = operation.updateDetails(updates, operatorId);

        if (updateResult.isFailure) {
            return Result.fail(updateResult.errorValue());
        }

        // Atualizar status do VVE se todas operações estiverem completas
        this.updateVVEStatus();

        return Result.ok();
    }

    // Marcar operação como iniciada
    public startOperation(
        operationId: string,
        actualStartTime: number,
        operatorId: string,
        cranesUsed?: number
    ): Result<void> {
        const operation = this.props.executedOperations.find(
            op => op.id.toString() === operationId
        );

        if (!operation) {
            return Result.fail("Operation not found in this VVE");
        }

        const startResult = operation.markAsStarted(actualStartTime, operatorId, cranesUsed);

        if (startResult.isFailure) {
            return Result.fail(startResult.errorValue());
        }

        return Result.ok();
    }

    // Marcar operação como completada
    public completeOperation(
        operationId: string,
        actualEndTime: number,
        operatorId: string,
        cranesUsed?: number
    ): Result<void> {
        const operation = this.props.executedOperations.find(
            op => op.id.toString() === operationId
        );

        if (!operation) {
            return Result.fail("Operation not found in this VVE");
        }

        const completeResult = operation.markAsCompleted(actualEndTime, operatorId, cranesUsed);

        if (completeResult.isFailure) {
            return Result.fail(completeResult.errorValue());
        }

        // Atualizar status do VVE se todas operações estiverem completas
        this.updateVVEStatus();

        return Result.ok();
    }

    // Atualizar status do VVE baseado nas operações
    private updateVVEStatus(): void {
        const allCompleted = this.props.executedOperations.every(
            op => op.status === "completed"
        );

        if (allCompleted && this.props.executedOperations.length > 0) {
            this.props.status = "Completed";
        } else if (this.props.executedOperations.some(op => op.status === "started" || op.status === "delayed")) {
            this.props.status = "In Progress";
        }
    }

    // Verificar se há operações atrasadas
    public hasDelayedOperations(): boolean {
        return this.props.executedOperations.some(op => op.status === "delayed");
    }

    // Calcular delay total
    public getTotalDelay(): number {
        return this.props.executedOperations.reduce(
            (total, op) => total + op.delayHours,
            0
        );
    }

    public static create(
        dto: IVVEDTO,
        id?: UniqueEntityID
    ): Result<VesselVisitExecution> {

        const { vvnId, vesselIdentifier, actualArrivalTime, creatorUserId, executedOperations } = dto;

        if (!vvnId) {
            return Result.fail<VesselVisitExecution>("VVE must reference an existing VVN");
        }

        if (!vesselIdentifier || vesselIdentifier.length === 0) {
            return Result.fail<VesselVisitExecution>("Vessel identifier is required");
        }

        if (!creatorUserId) {
            return Result.fail<VesselVisitExecution>("Creator User ID must be provided");
        }

        // Converter DTOs para entidades ExecutedOperation
        let operations: ExecutedOperation[] = [];

        if (executedOperations && executedOperations.length > 0) {
            const operationsOrError = executedOperations.map(opDto =>
                ExecutedOperation.create(opDto)
            );

            const hasError = operationsOrError.find(o => o.isFailure);
            if (hasError) {
                return Result.fail<VesselVisitExecution>("Invalid executed operation in VVE");
            }

            operations = operationsOrError.map(o => o.getValue());
        }

        const vve = new VesselVisitExecution(
            {
                vvnId,
                vesselIdentifier,
                actualArrivalTime: new Date(actualArrivalTime),
                creatorUserId,
                status: dto.status || "In Progress",
                executedOperations: operations
            },
            id
        );

        return Result.ok<VesselVisitExecution>(vve);
    }
}