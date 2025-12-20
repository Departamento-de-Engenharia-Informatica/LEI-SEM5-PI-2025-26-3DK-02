import { Mapper } from "../core/infra/Mapper";

import { OperationPlan } from "../domain/operationPlan";
import { Operation } from "../domain/operation";
import { OperationPlanId } from "../domain/operationPlanID";

import IOperationPlanDTO from "../dto/IOperationPlanDTO";
import { IOperationPlanPersistence } from "../dataschema/IOperationPlanPersistence";

import { UniqueEntityID } from "../core/domain/UniqueEntityID";

export class OperationPlanMap extends Mapper<OperationPlan> {

    public static toDTO(plan: OperationPlan): IOperationPlanDTO {
        return {
            domainId: plan.operationPlanId.toString(),
            vvnId: plan.vvnId,
            date: plan.date,
            algorithm: plan.algorithm,
            totalDelay: plan.totalDelay,
            operations: plan.operations.map(op => ({
                dock: op.dock,
                vesselName: op.vesselName,
                startTime: op.startTime,
                endTime: op.endTime,
                cranesUsed: op.cranesUsed
            }))
        };
    }

    public static toDomain(raw: IOperationPlanPersistence): OperationPlan {
        const planOrError = OperationPlan.create(
            {
                vvnId: raw.vvnId,
                date: raw.date,
                algorithm: raw.algorithm,
                totalDelay: raw.totalDelay,
                operations: raw.operations
            },
            raw.createdBy,
            new UniqueEntityID(raw.domainId)
        );

        if (planOrError.isFailure) {
            throw new Error(planOrError.errorValue().toString());
        }

        const plan = planOrError.getValue();

        // Restaurar auditLogs se existirem
        if (raw.auditLogs && raw.auditLogs.length > 0) {
            raw.auditLogs.forEach(log => {
                plan.addAuditLog({
                    timestamp: log.timestamp,
                    updatedBy: log.updatedBy,
                    changeReason: log.changeReason,
                    fieldsChanged: log.fieldsChanged
                });
            });
        }

        return plan;
    }

    public static toPersistence(plan: OperationPlan): IOperationPlanPersistence {
        return {
            domainId: plan.operationPlanId.toString(),
            vvnId: plan.vvnId,
            date: plan.date,
            algorithm: plan.algorithm,
            totalDelay: plan.totalDelay,
            createdBy: plan.createdBy,
            operations: plan.operations.map(op => ({
                dock: op.dock,
                vesselName: op.vesselName,
                startTime: op.startTime,
                endTime: op.endTime,
                cranesUsed: op.cranesUsed
            })),
            auditLogs: plan.auditLogs
        };
    }
}