import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  VesselVisitNotificationDto,
  CreatingVesselVisitNotificationDTO,
} from '../models/vvn.dto';
import { CargoManifestDto } from '../models/cargo-manifest.dto';
import {environment} from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class VvnService {

  // No environment.ts needed
  private base= environment.apiUrl + '/api/VesselVisitNotifications';

  constructor(private http: HttpClient) {}

  // -------------------------------------------------------------
  // BASIC CRUD
  // -------------------------------------------------------------
  getAll(): Observable<VesselVisitNotificationDto[]> {
    return this.http.get<VesselVisitNotificationDto[]>(this.base);
  }

  getById(id: string): Observable<VesselVisitNotificationDto> {
    return this.http.get<VesselVisitNotificationDto>(`${this.base}/${id}`);
  }

  // backward compatibility
  getVvnById(id: string): Observable<VesselVisitNotificationDto> {
    return this.getById(id);
  }

  create(dto: CreatingVesselVisitNotificationDTO) {
    return this.http.post<VesselVisitNotificationDto>(this.base, dto);
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }

  // -------------------------------------------------------------
  // SUBMISSION / APPROVAL WORKFLOW
  // -------------------------------------------------------------
  submit(id: string) {
    return this.http.put<VesselVisitNotificationDto>(
      `${this.base}/${id}/submit`,
      {}
    );
  }

  submitVvn(id: string) {
    return this.submit(id);
  }

  approve(id: string, body: { officerId: string; assignedDock: string }) {
    return this.http.post(`${this.base}/${id}/approve`, body);
  }

  reject(id: string, body: { officerId: string; reason: string }) {
    return this.http.post(`${this.base}/${id}/reject`, body);
  }

  reviewRejected(id: string) {
    return this.http.post(`${this.base}/${id}/reviewRejected`, {});
  }

  // -------------------------------------------------------------
  // FIELD UPDATES
  // -------------------------------------------------------------
  updateEtaEtd(id: string, eta: string, etd: string) {
    return this.http.put<VesselVisitNotificationDto>(
      `${this.base}/${id}/etaetd`,
      { eta, etd }
    );
  }

  updateSpecialInstructions(id: string, instructions: string) {
  return this.http.put<VesselVisitNotificationDto>(
    `${this.base}/${id}/special-instructions`,
    JSON.stringify(instructions),  // <-- wrap string
    {
      headers: { 'Content-Type': 'application/json' }
    }
  );
}


  toggleDangerousCargo(id: string) {
    return this.http.put<VesselVisitNotificationDto>(
      `${this.base}/${id}/toggle-dangerous-cargo`,
      {}
    );
  }

  // -------------------------------------------------------------
  // CARGO MANIFEST
  // -------------------------------------------------------------
  addCargoManifest(id: string, manifest: CargoManifestDto) {
    return this.http.post<VesselVisitNotificationDto>(
      `${this.base}/${id}/cargo-manifests`,
      manifest
    );
  }

  removeCargoManifest(id: string, type: string) {
    return this.http.delete<VesselVisitNotificationDto>(
      `${this.base}/${id}/cargo-manifests/${encodeURIComponent(type)}`
    );
  }

  // -------------------------------------------------------------
  // FILTER QUERIES
  // -------------------------------------------------------------
  getByStatus(status: string) {
    return this.http.get<VesselVisitNotificationDto[]>(`${this.base}/status/${status}`);
  }

  getStatusByRepresentative(repId: string) {
    return this.http.get(`${this.base}/representative/${repId}/status`);
  }

  getAllStatuses() {
    return this.http.get(`${this.base}/status/all`);
  }

  getByVesselId(vesselId: string) {
    return this.http.get<VesselVisitNotificationDto[]>(`${this.base}/vessels/${vesselId}`);
  }

  getByRepresentativeId(repId: string) {
    return this.http.get<VesselVisitNotificationDto[]>(`${this.base}/representatives/${repId}`);
  }

  getByTimeFrame(start: string, end: string) {
    return this.http.get<VesselVisitNotificationDto[]>(
      `${this.base}/timeframe?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`
    );
  }
}
