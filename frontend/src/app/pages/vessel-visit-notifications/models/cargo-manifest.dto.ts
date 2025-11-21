import { ContainerDto } from './container.dto';

export interface CargoManifestDto {
  type: number;             // Backend ManifestType enum (0 = Unloading, 1 = Loading)
  processingTime: number;
  containers: ContainerDto[];
  totalContainers?: number; // optional - backend calculates it
}
