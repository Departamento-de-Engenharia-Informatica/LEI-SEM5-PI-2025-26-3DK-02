export interface VesselDto {
  id?: string;              // optional when creating
  imo: string;
  name: string;
  vesselTypeId: string;
  operatorName: string;
}
