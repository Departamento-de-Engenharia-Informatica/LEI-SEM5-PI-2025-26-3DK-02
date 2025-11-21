// ----------------------
// ENUMS (match backend)
// ----------------------
export enum ManifestType {
  Unloading = 0,
  Loading = 1
}

export enum CargoType {
  General = 0,
  Reefer = 1,
  Dangerous = 2
}

// ----------------------
// CREW DTO
// ----------------------
export interface PersonInfoDto {
  name: string;
  citizenId: string;
  nationality: string;
  avaiable: boolean;
}

// ----------------------
// CONTAINER DTO
// ----------------------
export interface ContainerDto {
  containerId: string;
  cargoType: CargoType;
  contents: string;
  bay: number;
  row: number;
  tier: number;
}

// ----------------------
// CARGO MANIFEST DTO
// ----------------------
export interface CargoManifestDto {
  type: ManifestType;
  containers: ContainerDto[];
  totalContainers: number;
  processingTime: number;
}

// ----------------------
// VESSEL DTO (used in VVN)
// ----------------------
export interface VesselDto {
  id: string;
  imo: string;
  name: string;
  operatorName: string;
  vesselTypeId: string;
}

// ----------------------
// MAIN DTO RETURNED BY BACKEND
// ----------------------
export interface VesselVisitNotificationDto {
  id: string;
  eta: string;
  etd: string;
  containersInfo: CargoManifestDto[];
  captainId: string;
  securityMembersIds: string[];
  crewDto: PersonInfoDto[];
  status: string;
  dangerousCargo: boolean;
  specialInstructions: string;
  shippingAgentRepresentativeId: string;
  vesselsDto: VesselDto[];
  assignedDockId: string;
}

// ----------------------
// CREATE DTO (POST)
// ----------------------
export interface CreatingVesselVisitNotificationDTO {
  eta: string;
  etd: string;
  captainId: string;
  securityMembersIds: string[];
  crewDto: PersonInfoDto[];
  dangerousCargo: boolean;
  specialInstructions: string;
  shippingAgentRepresentativeId: string;
  vesselsDto: VesselDto[];
  assignedDockId: string;
  containersInfo: CargoManifestDto[];
}
