import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  CreatingVesselVisitExecutionDTO,
  VesselVisitExecutionDto
} from '../models/vve.dto';

@Injectable({ providedIn: 'root' })
export class VveService {

  private base = 'http://localhost:4000/api/vve';

  constructor(private http: HttpClient) {}

  getAll(): Observable<VesselVisitExecutionDto[]> {
    return this.http.get<VesselVisitExecutionDto[]>(this.base);
  }

  getByVvnId(vvnId: string): Observable<VesselVisitExecutionDto[]> {
    return this.http.get<VesselVisitExecutionDto[]>(`${this.base}/${vvnId}`);
  }

  create(dto: CreatingVesselVisitExecutionDTO): Observable<VesselVisitExecutionDto> {
    return this.http.post<VesselVisitExecutionDto>(this.base, dto);
  }

  updateBerthAndDock(
    vveId: string,
    actualBerthTime: string,
    actualDockId: string,
    operatorId: string
  ): Observable<VesselVisitExecutionDto> {

    const headers = new HttpHeaders({
      'x-operator-id': operatorId
    });

    return this.http.patch<VesselVisitExecutionDto>(
      `${this.base}/${vveId}/berth`,
      {
        actualBerthTime,
        actualDockId
      },
      { headers }
    );
  }
}
