import { OperationPlan } from "../../domain/operationPlan";
import { OperationPlanId } from "../../domain/operationPlanId";

export default interface IOperationPlanRepo {
  exists(plan: OperationPlan): Promise<boolean>;
  save(plan: OperationPlan): Promise<OperationPlan>;

  findByDomainId(
    planId: OperationPlanId | string
  ): Promise<OperationPlan>;

  findByVvnAndDay(
    vvnId: string,
    targetDay: Date
  ): Promise<OperationPlan[]>;
}
