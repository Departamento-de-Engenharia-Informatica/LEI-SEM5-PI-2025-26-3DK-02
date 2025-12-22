import IOperationPlanRepo from "./IRepos/IOperationPlan";
import { IResourceUtilizationDTO } from "../dto/IResourceUtilizationDTO";

export class ResourceUtilizationService {

    constructor(
        private operationPlanRepo: IOperationPlanRepo
    ) {}

    async getUtilization(
        resourceType: 'DOCK' | 'CRANE',
        resourceId: string,
        startDate: string,
        endDate: string
    ): Promise<IResourceUtilizationDTO> {

        const plans = await this.operationPlanRepo.findByDateRange(
            startDate,
            endDate
        );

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

        return {
            resourceType,
            resourceId,
            totalAllocatedTime,
            numberOfOperations
        };
    }
}
