import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from '../../../../environments/environment';

export interface StorageAreaDockRelationDto {
  dockId: string;
  distanceMeters: number;
}

export interface StorageAreaDTO {
  id: string;
  code: string;
  description: string;
  location: string;
  type: string; // "Yard" | "Warehouse"
  maxCapacityTEU: number;
  currentOccupancyTEU: number;
  portScope: boolean;
  servedDocks?: StorageAreaDockRelationDto[];
  active: boolean;
}

export interface CreatingStorageAreaDTO {
  code: string;
  description: string;
  location: string;
  type: string;
  maxCapacityTEU: number;
  portScope: boolean;
  servedDocks?: StorageAreaDockRelationDto[];
}

export interface UpdatingStorageAreaDTO {
  id: string;
  description?: string;
  location?: string;
  type?: string;
  maxCapacityTEU?: number;
  currentOccupancyTEU?: number;
  portScope?: boolean;
  servedDocks: { dockId: string; distanceMeters: number }[];
}

@Injectable({ providedIn: 'root' })
export class StorageAreaService {
  private baseUrl = environment.apiUrl + '/api/StorageArea';

  constructor(private http: HttpClient) {}

  getAll(): Observable<StorageAreaDTO[]> {
    return this.http.get<StorageAreaDTO[]>(this.baseUrl);
  }

  getById(id: string): Observable<StorageAreaDTO> {
    return this.http.get<StorageAreaDTO>(`${this.baseUrl}/${id}`);
  }

  create(dto: CreatingStorageAreaDTO): Observable<StorageAreaDTO> {
    return this.http.post<StorageAreaDTO>(this.baseUrl, dto);
  }

  update(id: string, dto: UpdatingStorageAreaDTO): Observable<StorageAreaDTO> {
    return this.http.patch<StorageAreaDTO>(`${this.baseUrl}/${id}`, dto);
  }

  inactivate(id: string): Observable<StorageAreaDTO> {
    return this.http.put<StorageAreaDTO>(`${this.baseUrl}/${id}/inactivate`, {});
  }

  delete(id: string): Observable<StorageAreaDTO> {
    return this.http.delete<StorageAreaDTO>(`${this.baseUrl}/${id}`);
  }
}
