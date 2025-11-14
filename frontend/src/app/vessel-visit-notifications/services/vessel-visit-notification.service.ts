import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/* -------------------- DTOs -------------------- */

export interface ContainerDto {
  containerId: string;
  cargoType: number;
  contents: string;
  bay: number;
  row: number;
  tier: number;
}

export interface CargoManifestDto {
  type: number; // 0 = unloading, 1 = loading
  containers: ContainerDto[];
  totalContainers?: number;
}

export interface PersonInfoDto {
  name: string;
  citizenId: string;
  nationality: string;
  avaiable?: boolean;
}

export interface VesselDto {
  id?: string;
  imo?: string;
  name?: string;
  vesselTypeId?: string;
  operatorName?: string;
}

export interface VesselVisitNotificationDto {
  id?: string;
  eta?: string;
  etd?: string;
  containersInfo?: CargoManifestDto[];
  captainId?: string;
  securityMembersIds?: string[];
  crewDto?: PersonInfoDto[];
  status?: string;
  dangerousCargo?: boolean;
  specialInstructions?: string;
  shippingAgentRepresentativeId?: string;
  vesselsDto?: VesselDto[];
}

/* -------------------- SERVICE -------------------- */

@Injectable({ providedIn: 'root' })
export class VesselVisitNotificationService {
  private baseUrl = 'http://localhost:5000/api/VesselVisitNotifications';

  constructor(private http: HttpClient) {}

  getAll(): Observable<VesselVisitNotificationDto[]> {
    return this.http.get<VesselVisitNotificationDto[]>(this.baseUrl);
  }

  getById(id: string): Observable<VesselVisitNotificationDto> {
    return this.http.get<VesselVisitNotificationDto>(`${this.baseUrl}/${id}`);
  }

  create(dto: VesselVisitNotificationDto): Observable<VesselVisitNotificationDto> {
    return this.http.post<VesselVisitNotificationDto>(this.baseUrl, dto);
  }

  updateETAETD(id: string, payload: { ETA: string; ETD: string }) {
    return this.http.put<VesselVisitNotificationDto>(`${this.baseUrl}/${id}/etaetd`, payload);
  }

  submit(id: string) {
    return this.http.put<VesselVisitNotificationDto>(`${this.baseUrl}/${id}/submit`, {});
  }

  addCargoManifest(id: string, cm: CargoManifestDto) {
    return this.http.post<VesselVisitNotificationDto>(`${this.baseUrl}/${id}/cargo-manifests`, cm);
  }

  toggleDangerousCargo(id: string) {
    return this.http.put<VesselVisitNotificationDto>(`${this.baseUrl}/${id}/toggle-dangerous-cargo`, {});
  }

  delete(id: string) {
    return this.http.delete<VesselVisitNotificationDto>(`${this.baseUrl}/${id}`);
  }

  getByRepresentative(representativeId: string) {
    return this.http.get<VesselVisitNotificationDto[]>(
      `${this.baseUrl}/representatives/${representativeId}`
    );
  }

  getByVessel(vesselId: string) {
    return this.http.get<VesselVisitNotificationDto[]>(
      `${this.baseUrl}/vessels/${vesselId}`
    );
  }

  getByStatus(status: string) {
    return this.http.get<VesselVisitNotificationDto[]>(
      `${this.baseUrl}/status/${encodeURIComponent(status)}`
    );
  }
}
