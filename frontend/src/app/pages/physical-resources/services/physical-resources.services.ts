import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from '../../../../environments/environment';

export interface PhysicalResourceDto {
  id: string;
  code: string;
  description: string;
  type: string;
  operationalCapacity: number;
  assignedAreaId?: string;
  setupTimeMinutes?: number;
  requiredQualifications?: string[];
  status: 'Active' | 'Inactive' | 'UnderMaintenance';
}

export interface CreatingPhysicalResourceDto {
  code: string;
  description: string;
  type: string;
  operationalCapacity: number;
  assignedAreaId?: string;
  setupTimeMinutes?: number;
  requiredQualifications?: string[];
}

export interface UpdatingPhysicalResourceDto {
  id: string;
  description?: string;
  operationalCapacity?: number;
  setupTimeMinutes?: number;
  assignedAreaId?: string;
  status?: string;
}

@Injectable({ providedIn: 'root' })
export class PhysicalResourceService {
  private baseUrl = environment.apiUrl + 'api/PhysicalResource';

  constructor(private http: HttpClient) {}

  /** Get all resources */
  getAll(): Observable<PhysicalResourceDto[]> {
    return this.http.get<PhysicalResourceDto[]>(this.baseUrl);
  }

  /** Get by ID */
  getById(id: string): Observable<PhysicalResourceDto> {
    return this.http.get<PhysicalResourceDto>(`${this.baseUrl}/${id}`);
  }

  /** Create */
  create(dto: CreatingPhysicalResourceDto): Observable<PhysicalResourceDto> {
    return this.http.post<PhysicalResourceDto>(this.baseUrl, dto);
  }

  /** Update existing */
  update(id: string, dto: UpdatingPhysicalResourceDto): Observable<PhysicalResourceDto> {
    return this.http.put<PhysicalResourceDto>(`${this.baseUrl}/${id}`, dto);
  }

  /** Activate resource (PATCH) */
  activate(id: string): Observable<PhysicalResourceDto> {
    return this.http.patch<PhysicalResourceDto>(`${this.baseUrl}/${id}/activate`, {});
  }

  /** Deactivate resource (PATCH) */
  deactivate(id: string): Observable<PhysicalResourceDto> {
    return this.http.patch<PhysicalResourceDto>(`${this.baseUrl}/${id}/deactivate`, {});
  }

  /** Toggle active/inactive automatically */
  toggleStatus(resource: PhysicalResourceDto): Observable<PhysicalResourceDto> {
    const isActive = resource.status === 'Active';
    return this.http.patch<PhysicalResourceDto>(
      `${this.baseUrl}/${resource.id}/${isActive ? 'deactivate' : 'activate'}`,
      {}
    );
  }
}
