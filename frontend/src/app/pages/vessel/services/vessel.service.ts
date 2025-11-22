import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from '../../../../environments/environment';

export interface VesselDto {
  id: string;
  imo: string;
  name: string;
  vesselTypeId: string;
  operatorName: string;
}

export interface CreatingVesselDto {
  imo: string;
  name: string;
  vesselTypeId: string;
  operatorName: string;
}

@Injectable({ providedIn: 'root' })
export class VesselService {
  private baseUrl = environment.apiUrl + '/api/vessels';

  constructor(private http: HttpClient) {}

  getAll(): Observable<VesselDto[]> {
    return this.http.get<VesselDto[]>(this.baseUrl);
  }

  create(dto: CreatingVesselDto): Observable<VesselDto> {
    return this.http.post<VesselDto>(this.baseUrl, dto);
  }

  update(id: string, dto: VesselDto): Observable<VesselDto> {
    return this.http.put<VesselDto>(`${this.baseUrl}/${id}`, dto);
  }

  getById(id: string): Observable<VesselDto> {
    return this.http.get<VesselDto>(`${this.baseUrl}/${id}`);
  }
}
