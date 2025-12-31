import { Result } from "../../core/logic/Result";
import IOperationPlanDTO from "../../dto/IOperationPlanDTO";
import IVVEDTO from "../../dto/IVesselVisitExecutionDTO";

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

  // New: return Vessel Visit Notifications (VVNs) that don't have an Operation Plan yet.
  // If `date` is provided, only VVNs for that date are returned (ISO yyyy-mm-dd).
  getVVNsWithoutOperationPlan(date?: string): Promise<Result<IVVEDTO[]>>;

  // New: regenerate operation plans for a given date using selected algorithm
  regenerateForDate(
    date: string,
    algorithm: string,
    author: string,
    overwrite: boolean
  ): Promise<Result<{ created: IOperationPlanDTO[]; message?: string }>>;
}
