import { Repo } from "../../core/infra/Repo";
import { OperationPlan } from "../../domain/operationPlan";
import { OperationPlanId } from "../../domain/operationPlanId";

export default interface IOperationPlanRepo extends Repo<OperationPlan> {
  save(plan: OperationPlan): Promise<OperationPlan>;
  findById(id: OperationPlanId): Promise<OperationPlan | null>;
  findByDate(date: string): Promise<OperationPlan[]>;
  findAll(): Promise<OperationPlan[]>;
}
