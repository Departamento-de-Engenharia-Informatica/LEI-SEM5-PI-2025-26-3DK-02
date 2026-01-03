import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs'; // <--- IMPORTANTE: Adicionar 'map'

import {
  CreatingVesselVisitExecutionDTO,
  VesselVisitExecutionDto
} from '../models/vve.dto';

@Injectable({ providedIn: 'root' })
export class VveService {

  private base = 'http://localhost:4000/api/vve';

  constructor(private http: HttpClient) {}




  getById(domainId: string): Observable<VesselVisitExecutionDto | undefined> {
    return this.getAll().pipe(
      map(list => list.find(vve => vve.domainId === domainId))
    );
  }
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
  ) {
  return this.http.patch(
    `${this.base}/${vveId}/berth`,
    {
      actualBerthTime,
      actualDockId
    },
    {
      headers: {
        'x-operator-id': operatorId
      }
    }
  );
}

  startOperation(
    vveId: string,
    operationId: string,
    data: { actualStartTime: number, cranesUsed: number, operatorId: string }
  ): Observable<any> {
    return this.http.patch(
      `${this.base}/${vveId}/operations/${operationId}/start`,
      data
    );
  }

  completeOperation(
    vveId: string,
    operationId: string,
    data: { actualEndTime: number, cranesUsed: number, operatorId: string }
  ): Observable<any> {
    return this.http.patch(
      `${this.base}/${vveId}/operations/${operationId}/complete`,
      data
    );
  }


}
