import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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


  // ADICIONAR ESTE MÉTODO:
  updateOperation(
    vveId: string,
    operationId: string,
    data: { actualStartTime?: number; actualEndTime?: number; cranesUsed?: number; operatorId: string }
  ): Observable<any> {
    // Nota: O endpoint exato depende de como definiste a rota no backend.
    // Baseado no padrão, deve ser um PATCH direto na operação:
    return this.http.patch(
      `${this.base}/${vveId}/operations/${operationId}`,
      data
    );
  }

  // --- NEW: completeVVE endpoint to mark a VVE as Completed ---
  completeVVE(
    vveId: string,
    actualUnberthTime: string,
    actualPortDepartureTime: string,
    operatorId: string,
    berthOccupancyMinutes?: number | null,
    departureOffsetMinutes?: number | null
  ): Observable<any> {
    return this.http.patch(
      `${this.base}/${vveId}/complete`,
      { actualUnberthTime, actualPortDepartureTime, metrics: { berthOccupancyMinutes, departureOffsetMinutes } },
      {
        headers: {
          'x-operator-id': operatorId
        }
      }
    );
  }

  // Query with filters and pagination - server-side
  query(options: {
    startDate?: string;
    endDate?: string;
    vesselIdentifier?: string;
    vvnId?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }): Observable<{ items: VesselVisitExecutionDto[]; total: number; page: number; pageSize: number }> {
    let params: any = {};
    if (options.startDate) params.startDate = options.startDate;
    if (options.endDate) params.endDate = options.endDate;
    if (options.vesselIdentifier) params.vesselIdentifier = options.vesselIdentifier;
    if (options.vvnId) params.vvnId = options.vvnId;
    if (options.status) params.status = options.status;
    if (options.page) params.page = options.page.toString();
    if (options.pageSize) params.pageSize = options.pageSize.toString();

    return this.http.get<{ items: VesselVisitExecutionDto[]; total: number; page: number; pageSize: number }>(this.base, { params });
  }
}
