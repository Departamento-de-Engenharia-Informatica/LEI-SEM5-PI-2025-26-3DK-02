import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  CreatingIncidentDTO,
  IncidentDto
} from '../models/incident.dto';

@Injectable({ providedIn: 'root' })
export class IncidentService {

  private base = 'http://localhost:4000/api/incidents';

  constructor(private http: HttpClient) {}

  getIncidents(filters?: any): Observable<IncidentDto[]> {
    let params = new HttpParams();

    if (filters) {
      if (filters.severity) {
        params = params.set('severity', filters.severity);
      }
      if (filters.status) {
        params = params.set('status', filters.status);
      }
      if (filters.startDate) {
        params = params.set('startDate', filters.startDate);
      }
      if (filters.endDate) {
        params = params.set('endDate', filters.endDate);
      }
    }

    return this.http.get<IncidentDto[]>(this.base, { params });
  }

  createIncident(dto: CreatingIncidentDTO): Observable<IncidentDto> {
    return this.http.post<IncidentDto>(this.base, dto);
  }

  addVVEToIncident(incidentId: string, vveId: string): Observable<IncidentDto> {
    return this.http.post<IncidentDto>(`${this.base}/${incidentId}/vve`, {
      affectedVVEIds: [vveId]
    });
  }

  removeVVEFromIncident(incidentId: string, vveId: string): Observable<IncidentDto> {
    return this.http.delete<IncidentDto>(`${this.base}/${incidentId}/vve/${vveId}`);
  }

  resolveIncident(incidentId: string, endTime: string): Observable<IncidentDto> {
    return this.http.patch<IncidentDto>(`${this.base}/${incidentId}/resolve`, { endTime });
  }

  updateIncident(dto: Partial<IncidentDto>): Observable<IncidentDto> {
    return this.http.patch<IncidentDto>(this.base, dto);
  }
}
