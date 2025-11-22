import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from '../../../../environments/environment';

export interface DockDTO {
  id: string;
  name: string;
  location: string;
  length: number;
  depth: number;
  maxDraft: number;
  stsCranes: number;
  active: boolean;
  vesselTypes: string[];
}

export interface CreatingDockDTO {
  name: string;
  location: string;
  length: number;
  depth: number;
  maxDraft: number;
  stsCranes: number;
  vesselTypes: string[];
}

@Injectable({ providedIn: 'root' })
export class DockService {
  //  Use HTTP instead of HTTPS to avoid the self-signed certificate issue
  private baseUrl = environment.apiUrl + '/api/Dock';

  constructor(private http: HttpClient) {}

  getAll(): Observable<DockDTO[]> {
    return this.http.get<DockDTO[]>(this.baseUrl);
  }

  getById(id: string): Observable<DockDTO> {
    return this.http.get<DockDTO>(`${this.baseUrl}/${id}`);
  }

  getByName(name: string): Observable<DockDTO[]> {
    return this.http.get<DockDTO[]>(`${this.baseUrl}/ByName/${encodeURIComponent(name)}`);
  }

  getByLocation(location: string): Observable<DockDTO[]> {
    return this.http.get<DockDTO[]>(`${this.baseUrl}/ByLocation/${encodeURIComponent(location)}`);
  }

  getByVesselType(vesselTypeId: string): Observable<DockDTO[]> {
    return this.http.get<DockDTO[]>(`${this.baseUrl}/ByVesselType/${vesselTypeId}`);
  }

  create(dto: CreatingDockDTO): Observable<DockDTO> {
    return this.http.post<DockDTO>(this.baseUrl, dto);
  }

  updateName(id: string, name: string): Observable<DockDTO> {
    return this.http.patch<DockDTO>(
      `${this.baseUrl}/${id}/Name`,
      JSON.stringify(name),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  updateLocation(id: string, location: string): Observable<DockDTO> {
    return this.http.patch<DockDTO>(
      `${this.baseUrl}/${id}/Location`,
      JSON.stringify(location),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  updateDimensions(id: string, length: number, depth: number, maxDraft: number): Observable<DockDTO> {
    return this.http.patch<DockDTO>(`${this.baseUrl}/${id}/Dimensions`, { length, depth, maxDraft });
  }

  updateSTSCranes(id: string, number: number): Observable<DockDTO> {
    return this.http.patch<DockDTO>(`${this.baseUrl}/${id}/stsCranes`, { number });
  }

  changeStatus(id: string): Observable<DockDTO> {
    return this.http.patch<DockDTO>(`${this.baseUrl}/${id}/ChangeStatus`, {});
  }

  addVesselType(id: string, vesselTypeId: string): Observable<DockDTO> {
    return this.http.patch<DockDTO>(`${this.baseUrl}/${id}/AddVesselType/${vesselTypeId}`, {});
  }

  removeVesselType(id: string, vesselTypeId: string): Observable<DockDTO> {
    return this.http.patch<DockDTO>(`${this.baseUrl}/${id}/RemoveVesselType/${vesselTypeId}`, {});
  }

  delete(id: string): Observable<DockDTO> {
    return this.http.delete<DockDTO>(`${this.baseUrl}/${id}`);
  }
}
