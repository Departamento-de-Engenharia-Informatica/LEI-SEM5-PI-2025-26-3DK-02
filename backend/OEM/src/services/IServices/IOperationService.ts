import { Result } from "../../core/logic/Result";
import IOperationDTO from "../../dto/IOperationDTO";

interface AuditData {
    timestamp: number;
    updatedBy: string;
    changeReason: string;
    fieldsChanged: string[];
}

export default interface IOperationService {
    updateOperation(
        operationId: string,
        fieldsToUpdate: Partial<IOperationDTO>,
        auditData: AuditData
    ): Promise<Result<IOperationDTO>>;
}