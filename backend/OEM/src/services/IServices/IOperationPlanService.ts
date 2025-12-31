import { Result } from "../../core/logic/Result";
import IOperationPlanDTO from "../../dto/IOperationPlanDTO";

export default interface IOperationPlanService {

  createOperationPlan(
    dto: IOperationPlanDTO,
    createdBy: string
  ): Promise<Result<IOperationPlanDTO>>;

  getAll(): Promise<Result<IOperationPlanDTO[]>>;

  getByDate(date: string): Promise<Result<IOperationPlanDTO[]>>;

  updateOperationPlan(
    id: string,
    fieldsToUpdate: Partial<IOperationPlanDTO>,
    auditData: {
      timestamp: number;
      updatedBy: string;
      changeReason: string;
      fieldsChanged: string[];
    }
  ): Promise<Result<IOperationPlanDTO>>;

  getByDateRange(
    startDate: string,
    endDate: string
  ): Promise<Result<IOperationPlanDTO[]>>;

  getByVesselIdentifier(
    vesselIdentifier: string
  ): Promise<Result<IOperationPlanDTO[]>>;
}

