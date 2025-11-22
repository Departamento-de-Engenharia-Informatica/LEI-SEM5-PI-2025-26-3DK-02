import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from '../../../../environments/environment';

export interface VesselTypeDTO {
  id: string;
  name: string;
  description: string;
  capacity: number;
  maxRows: number;
  maxBays: number;
  maxTiers: number;
  active: boolean;
}

export interface CreatingVesselTypeDTO {
  name: string;
  description: string;
  capacity: number;
  maxRows: number;
  maxBays: number;
  maxTiers: number;
}

@Injectable({ providedIn: 'root' })
export class VesselTypeService {
  private baseUrl = environment.apiUrl + '/api/VesselTypes';

  constructor(private http: HttpClient) {}

  getAll(): Observable<VesselTypeDTO[]> {
    return this.http.get<VesselTypeDTO[]>(this.baseUrl);
  }

  getById(id: string): Observable<VesselTypeDTO> {
    return this.http.get<VesselTypeDTO>(`${this.baseUrl}/${id}`);
  }

  create(dto: CreatingVesselTypeDTO): Observable<VesselTypeDTO> {
    return this.http.post<VesselTypeDTO>(this.baseUrl, dto);
  }

  update(id: string, dto: VesselTypeDTO): Observable<VesselTypeDTO> {
    return this.http.put<VesselTypeDTO>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: string): Observable<VesselTypeDTO> {
    return this.http.delete<VesselTypeDTO>(`${this.baseUrl}/${id}`);
  }
}
