import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DockDTO {
  id: string;
  name: string;
  location: string;
  length: number;
  depth: number;
  maxDraft: number;
  STSCranes: number;
  active: boolean;
  vesselTypes: string[];
}

export interface CreatingDockDTO {
  name: string;
  location: string;
  length: number;
  depth: number;
  maxDraft: number;
  STSCranes: number;
  vesselTypes: string[];
}

@Injectable({ providedIn: 'root' })
export class DockService {
  // 👇 Hardcoded API base URL
  private baseUrl = 'https://localhost:5001/api/Dock';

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
    return this.http.patch<DockDTO>(`${this.baseUrl}/${id}/Name`, name);
  }

  updateLocation(id: string, location: string): Observable<DockDTO> {
    return this.http.patch<DockDTO>(`${this.baseUrl}/${id}/Location`, location);
  }

  updateDimensions(id: string, length: number, depth: number, maxDraft: number): Observable<DockDTO> {
    return this.http.patch<DockDTO>(`${this.baseUrl}/${id}/Dimensions`, { length, depth, maxDraft });
  }

  updateSTSCranes(id: string, number: number): Observable<DockDTO> {
    return this.http.patch<DockDTO>(`${this.baseUrl}/${id}/STSCranes`, { number });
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
