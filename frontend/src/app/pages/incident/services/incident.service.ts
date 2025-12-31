import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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
    return this.http.get<IncidentDto[]>(this.base, { params: filters });
  }


  createIncident(dto: CreatingIncidentDTO): Observable<IncidentDto> {
    return this.http.post<IncidentDto>(this.base, dto);
  }


  addVVEToIncident(incidentId: string, vveId: string): Observable<IncidentDto> {
    return this.http.post<IncidentDto>(`${this.base}/${incidentId}/vve`, { vveId });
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
