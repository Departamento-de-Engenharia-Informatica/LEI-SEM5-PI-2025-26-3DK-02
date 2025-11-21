import { PersonInfoDto } from './person-info.dto';
import { CargoManifestDto } from './cargo-manifest.dto';
import { VesselDto } from './vessel.dto';

export interface VesselVisitNotificationDto {
  id: string;
  eta: string;
  etd: string;

  captainId: string;
  securityMembersIds: string[];
  crewDto: PersonInfoDto[];

  dangerousCargo: boolean;
  specialInstructions: string;

  shippingAgentRepresentativeId: string;

  vesselsDto: VesselDto[];
  containersInfo: CargoManifestDto[];

  status: string;
  assignedDockId?: string;
}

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
  containersInfo: CargoManifestDto[];

  assignedDockId: string;
}
