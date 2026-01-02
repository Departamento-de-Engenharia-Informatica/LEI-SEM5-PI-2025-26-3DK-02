// incident-type.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { IncidentTypeDTO, CreateIncidentTypeDTO } from '../models/incident-type.dto';

@Injectable({
  providedIn: 'root'
})
export class IncidentTypeService {
  private baseUrl = `${environment.apiUrl}/incident-types`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<IncidentTypeDTO[]> {
    return this.http.get<IncidentTypeDTO[]>(this.baseUrl);
  }

  getRootTypes(): Observable<IncidentTypeDTO[]> {
    return this.http.get<IncidentTypeDTO[]>(`${this.baseUrl}/root`);
  }

  getChildTypes(parentId: string): Observable<IncidentTypeDTO[]> {
    return this.http.get<IncidentTypeDTO[]>(`${this.baseUrl}/parent/${parentId}`);
  }

  getHierarchy(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/hierarchy`);
  }

  getById(id: string): Observable<IncidentTypeDTO> {
    return this.http.get<IncidentTypeDTO>(`${this.baseUrl}/${id}`);
  }

  createIncidentType(data: CreateIncidentTypeDTO): Observable<IncidentTypeDTO> {
    return this.http.post<IncidentTypeDTO>(this.baseUrl, data);
  }

  updateIncidentType(id: string, data: Partial<IncidentTypeDTO>): Observable<IncidentTypeDTO> {
    return this.http.put<IncidentTypeDTO>(`${this.baseUrl}/${id}`, data);
  }

  deactivate(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
