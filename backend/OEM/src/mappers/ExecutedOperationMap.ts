// src/mappers/ExecutedOperationMap.ts
import { Mapper } from "../core/infra/Mapper";
import { ExecutedOperation } from "../domain/ExecutedOperation";
import IExecutedOperationDTO from "../dto/IExecutedOperationDTO";
import { IExecutedOperationPersistence } from "../dataschema/IExecutedOperationPersistence";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

export class ExecutedOperationMap extends Mapper<ExecutedOperation> {

    public static toDTO(operation: ExecutedOperation): IExecutedOperationDTO {
        return {
            domainId: operation.id.toString(),
            plannedOperationId: operation.plannedOperationId,
            dock: operation.dock,
            vesselName: operation.vesselName,
            plannedStartTime: operation.plannedStartTime,
            plannedEndTime: operation.plannedEndTime,
            actualStartTime: operation.actualStartTime,
            actualEndTime: operation.actualEndTime,
            cranesUsed: operation.cranesUsed,
            status: operation.status,
            executedBy: operation.executedBy,
            timestamp: operation.timestamp.toISOString()
        };
    }

    public static toDomain(raw: IExecutedOperationPersistence): ExecutedOperation {
        const operationOrError = ExecutedOperation.create(
            {
                plannedOperationId: raw.plannedOperationId,
                dock: raw.dock,
                vesselName: raw.vesselName,
                plannedStartTime: raw.plannedStartTime,
                plannedEndTime: raw.plannedEndTime,
                actualStartTime: raw.actualStartTime,
                actualEndTime: raw.actualEndTime,
                cranesUsed: raw.cranesUsed,
                status: raw.status,
                executedBy: raw.executedBy,
                timestamp: raw.timestamp.toISOString()
            },
            new UniqueEntityID(raw.domainId)
        );

        if (operationOrError.isFailure) {
            throw new Error(operationOrError.errorValue().toString());
        }

        return operationOrError.getValue();
    }

    public static toPersistence(operation: ExecutedOperation): IExecutedOperationPersistence {
        return {
            domainId: operation.id.toString(),
            plannedOperationId: operation.plannedOperationId,
            dock: operation.dock,
            vesselName: operation.vesselName,
            plannedStartTime: operation.plannedStartTime,
            plannedEndTime: operation.plannedEndTime,
            actualStartTime: operation.actualStartTime,
            actualEndTime: operation.actualEndTime,
            cranesUsed: operation.cranesUsed,
            status: operation.status,
            executedBy: operation.executedBy,
            timestamp: operation.timestamp
        };
    }
}