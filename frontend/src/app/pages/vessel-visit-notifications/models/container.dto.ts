export type CargoType =
  | "General"
  | "Reefer"
  | "Electronics"
  | "HAZMAT"
  | "Oversized";

export interface ContainerDto {
  ContainerId: string;
  CargoType: CargoType;
  Contents: string;
  Bay: number;
  Row: number;
  Tier: number;
}
