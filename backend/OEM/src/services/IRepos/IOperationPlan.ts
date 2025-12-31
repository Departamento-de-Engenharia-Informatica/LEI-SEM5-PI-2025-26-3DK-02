import { Repo } from "../../core/infra/Repo";
import { OperationPlan } from "../../domain/operationPlan";
import { OperationPlanId } from "../../domain/operationPlanID";

export default interface IOperationPlanRepo extends Repo<OperationPlan> {
  save(plan: OperationPlan): Promise<OperationPlan>;
  findById(id: OperationPlanId): Promise<OperationPlan | null>;
  findByDate(date: string): Promise<OperationPlan[]>;
  findAll(): Promise<OperationPlan[]>;
  findByDateRange(startDate: string, endDate: string): Promise<OperationPlan[]>;
  findByVesselIdentifier(
    vesselIdentifier: string
  ): Promise<OperationPlan[]>;

  // New: find plan by associated VVN id (returns single plan or null)
  findByVvnId(vvnId: string): Promise<OperationPlan | null>;

  // New: remove all plans for a date (used when overwrite = true)
  removeByDate(date: string): Promise<void>;
}
