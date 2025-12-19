import IOperationDTO from "./IOperationDTO";

export default interface IOperationPlanDTO {
  domainId?: string;
  date: string;
  algorithm: string;
  totalDelay: number;
  operations: IOperationDTO[];
  updatedBy?: string;
  changeReason?: string;
}
