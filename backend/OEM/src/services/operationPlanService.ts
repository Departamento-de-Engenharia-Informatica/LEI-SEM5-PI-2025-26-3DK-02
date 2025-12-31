import { Service, Inject } from "typedi";
import config from "../../config";

import { Result } from "../core/logic/Result";
import IOperationPlanService from "./IServices/IOperationPlanService";
import IOperationPlanDTO from "../dto/IOperationPlanDTO";

import { OperationPlan } from "../domain/operationPlan";
import { OperationPlanMap } from "../mappers/OperationPlanMap";

import IOperationPlanRepo from "../services/IRepos/IOperationPlan";
import { Operation } from "../domain/operation";
import { OperationPlanId } from "../domain/operationPlanID";

@Service()
export default class OperationPlanService implements IOperationPlanService {
    constructor(
        @Inject(config.repos.operationPlan.name)
        private operationPlanRepo: IOperationPlanRepo
    ) {}

    public async createOperationPlan(dto: IOperationPlanDTO, createdBy: string): Promise<Result<IOperationPlanDTO>> {
        const planOrError = OperationPlan.create(dto, createdBy);
        if (planOrError.isFailure) return Result.fail(planOrError.errorValue());

        const plan = planOrError.getValue();
        await this.operationPlanRepo.save(plan);
        return Result.ok(OperationPlanMap.toDTO(plan));
    }

    public async getAll(): Promise<Result<IOperationPlanDTO[]>> {
        const plans = await this.operationPlanRepo.findAll();
        return Result.ok(plans.map(OperationPlanMap.toDTO));
    }

    public async getByDate(date: string): Promise<Result<IOperationPlanDTO[]>> {
        const plans = await this.operationPlanRepo.findByDate(date);
        return Result.ok(plans.map(OperationPlanMap.toDTO));
    }

    public async updateOperationPlan(
        planId: string,
        fieldsToUpdate: Partial<IOperationPlanDTO>,
        auditData: {
            timestamp: number;
            updatedBy: string;
            changeReason: string;
            fieldsChanged: string[];
        }
    ): Promise<Result<IOperationPlanDTO>> {
        try {
            const operationPlanId = new OperationPlanId(planId);
            const existingPlan = await this.operationPlanRepo.findById(operationPlanId);
            if (!existingPlan) return Result.fail(`Operation plan with id ${planId} not found`);

            // Atualiza campos
            if (fieldsToUpdate.date !== undefined) existingPlan.props.date = fieldsToUpdate.date;
            if (fieldsToUpdate.algorithm !== undefined) existingPlan.props.algorithm = fieldsToUpdate.algorithm;
            if (fieldsToUpdate.totalDelay !== undefined) existingPlan.props.totalDelay = fieldsToUpdate.totalDelay;

            if (fieldsToUpdate.operations !== undefined) {
                const operationsOrError = fieldsToUpdate.operations.map(opDto => Operation.create(opDto));
                const hasError = operationsOrError.find(o => o.isFailure);
                if (hasError) return Result.fail("Invalid operation in update");
                existingPlan.props.operations = operationsOrError.map(o => o.getValue());
            }

            existingPlan.addAuditLog(auditData);
            await this.operationPlanRepo.save(existingPlan);
            return Result.ok(OperationPlanMap.toDTO(existingPlan));

        } catch (error) {
            return Result.fail(`Failed to update operation plan: ${error.message}`);
        }
    }

    // US 4.1.6
    public async getResourceAllocationSummary(
        resourceType: 'DOCK' | 'CRANE',
        resourceId: string,
        startDate: string,
        endDate: string
    ): Promise<Result<{ resourceType: string; resourceId: string; totalAllocatedTime: number; numberOfOperations: number }>> {
        try {
            const plans = await this.operationPlanRepo.findByDateRange(startDate, endDate);
            let totalAllocatedTime = 0;
            let numberOfOperations = 0;

            for (const plan of plans) {
                for (const op of plan.operations) {
                    const duration = op.endTime - op.startTime;

                    if (resourceType === 'DOCK' && op.dock === resourceId) {
                        totalAllocatedTime += duration;
                        numberOfOperations++;
                    }

                    if (resourceType === 'CRANE') {
                        totalAllocatedTime += duration * op.cranesUsed;
                        numberOfOperations++;
                    }
                }
            }

            return Result.ok({ resourceType, resourceId, totalAllocatedTime, numberOfOperations });

        } catch (error) {
            return Result.fail(`Failed to calculate resource allocation: ${error.message}`);
        }
    }

    public async getByDateRange(
      startDate: string,
      endDate: string
    ): Promise<Result<IOperationPlanDTO[]>> {

      try {
        if (!startDate || !endDate) {
          return Result.fail("Start date and end date are required");
        }

        const plans =
          await this.operationPlanRepo.findByDateRange(startDate, endDate);

        return Result.ok(plans.map(OperationPlanMap.toDTO));

      } catch (error: any) {
        return Result.fail(
          `Failed to fetch operation plans by date range: ${error.message}`
        );
      }
    }

    public async getByVesselIdentifier(
        vesselIdentifier: string
        ): Promise<Result<IOperationPlanDTO[]>> {

        try {
        if (!vesselIdentifier) {
          return Result.fail("Vessel identifier is required");
        }

        const plans =
          await this.operationPlanRepo.findByVesselIdentifier(vesselIdentifier);

        return Result.ok(plans.map(OperationPlanMap.toDTO));

        } catch (error: any) {
        return Result.fail(
          `Failed to fetch operation plans by vessel: ${error.message}`
        );
    }
}



}
