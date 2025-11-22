import { ContainerDto } from './container.dto';

export type ManifestType = "Loading" | "Unloading";

export interface CargoManifestDto {
  Type: ManifestType;
  Containers: ContainerDto[];
  TotalContainers: number;
  ProcessingTime: number;
}

