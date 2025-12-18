import { Result } from "../../core/logic/Result";
import IOperationPlanDTO from "../../dto/IOperationPlanDTO";

export default interface IOperationPlanService {
  createOperationPlan(
    dto: IOperationPlanDTO,
    createdBy: string
  ): Promise<Result<IOperationPlanDTO>>;

  getAll(): Promise<Result<IOperationPlanDTO[]>>;
}
