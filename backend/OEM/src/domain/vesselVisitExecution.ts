import { Entity } from "../core/domain/Entity";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";

import { VesselVisitExecutionId } from "./vesselVisitExecutionID";
import { ExecutedOperation } from "./ExecutedOperation";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";

interface AuditLog {
    timestamp: number;
    updatedBy: string;
    field: string;
    oldValue: any;
    newValue: any;
}

interface VVEProps {
    vvnId: string;
    vesselIdentifier: string;
    actualArrivalTime: Date;

    actualBerthTime?: Date;
    actualDockId?: string;

    plannedDockId: string;

    creatorUserId: string;
    status: string;
    executedOperations: ExecutedOperation[];

    auditLogs: AuditLog[];
    notes: string[];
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

    get auditLogs(): AuditLog[] {
        return this.props.auditLogs;
    }

    get notes(): string[] {
        return this.props.notes;
    }

    // New getters for planned/actual dock ids so callers can access them directly
    get plannedDockId(): string {
        return this.props.plannedDockId;
    }

    get actualDockId(): string | undefined {
        return this.props.actualDockId;
    }

    private constructor(props: VVEProps, id?: UniqueEntityID) {
        super(props, id);
    }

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

        this.updateVVEStatus();
        return Result.ok();
    }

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

        this.updateVVEStatus();
        return Result.ok();
    }

    private updateVVEStatus(): void {
        const allCompleted = this.props.executedOperations.every(
            op => op.status === "completed"
        );

        if (allCompleted && this.props.executedOperations.length > 0) {
            this.props.status = "Completed";
        } else if (
            this.props.executedOperations.some(
                op => op.status === "started" || op.status === "delayed"
            )
        ) {
            this.props.status = "In Progress";
        }
    }

    public hasDelayedOperations(): boolean {
        return this.props.executedOperations.some(op => op.status === "delayed");
    }

    public getTotalDelay(): number {
        return this.props.executedOperations.reduce(
            (total, op) => total + op.delayHours,
            0
        );
    }

    /* 4.1.8 – UPDATE BERTH TIME & DOCK USED */

    public updateBerthAndDock(
        actualBerthTime: Date,
        actualDockId: string,
        operatorId: string
    ): Result<void> {

        this.props.auditLogs.push({
            timestamp: Date.now(),
            updatedBy: operatorId,
            field: "actualBerthTime",
            oldValue: this.props.actualBerthTime,
            newValue: actualBerthTime
        });

        this.props.actualBerthTime = actualBerthTime;

        this.props.auditLogs.push({
            timestamp: Date.now(),
            updatedBy: operatorId,
            field: "actualDockId",
            oldValue: this.props.actualDockId,
            newValue: actualDockId
        });

        this.props.actualDockId = actualDockId;

        // Automatic discrepancy detection
        if (this.props.plannedDockId !== actualDockId) {
            this.props.notes.push(
                `Dock mismatch: planned=${this.props.plannedDockId}, actual=${actualDockId}`
            );
        }

        return Result.ok();
    }

    public static create(
        dto: IVVEDTO & { plannedDockId: string },
        id?: UniqueEntityID
    ): Result<VesselVisitExecution> {

        const {
            vvnId,
            vesselIdentifier,
            actualArrivalTime,
            creatorUserId,
            executedOperations,
            plannedDockId
        } = dto;

        if (!vvnId) {
            return Result.fail<VesselVisitExecution>("VVE must reference an existing VVN");
        }

        if (!plannedDockId) {
            return Result.fail<VesselVisitExecution>("Planned dock must be provided");
        }

        if (!vesselIdentifier || vesselIdentifier.length === 0) {
            return Result.fail<VesselVisitExecution>("Vessel identifier is required");
        }

        if (!creatorUserId) {
            return Result.fail<VesselVisitExecution>("Creator User ID must be provided");
        }

        let operations: ExecutedOperation[] = [];

        if (executedOperations && executedOperations.length > 0) {
            // CORREÇÃO AQUI: Passar o ID existente ao recriar a operação
            const operationsOrError = executedOperations.map(opDto =>
                ExecutedOperation.create(
                    opDto,
                    // Garante que o ID da base de dados é preservado na entidade de domínio
                    opDto.domainId ? new UniqueEntityID(opDto.domainId) : undefined
                )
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
                actualBerthTime: dto.actualBerthTime ? new Date(dto.actualBerthTime) : undefined,
                actualDockId: dto.actualDockId, // Certifica-te que isto vem do DTO
                plannedDockId: dto.plannedDockId ?? 'UNKNOWN',
                creatorUserId,
                status: dto.status || "In Progress",
                executedOperations: operations,
                auditLogs: dto.auditLogs || [], // Mantém logs se existirem
                notes: dto.notes || []
            },
            id
        );

        return Result.ok<VesselVisitExecution>(vve);
    }
}
