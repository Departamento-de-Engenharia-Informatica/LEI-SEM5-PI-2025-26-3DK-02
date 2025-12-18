export default interface IOperationDTO {
    id: string;
  vesselName: string;
  dock: string;
  startTime: number;
  endTime: number;
  cranesUsed?: number;
  updatedBy: string;
  changeReason: string;
}
