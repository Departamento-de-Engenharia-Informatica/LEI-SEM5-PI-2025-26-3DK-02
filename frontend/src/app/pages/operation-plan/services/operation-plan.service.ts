import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OperationPlanDto } from '../models/operation-plan.dto';

@Injectable({ providedIn: 'root' })
export class OperationPlanService {

  private baseUrl = 'http://localhost:4000/api/operation-plans';

  constructor(private http: HttpClient) {}

  /** Get all operation plans */
  getAll(): Observable<OperationPlanDto[]> {
    return this.http.get<OperationPlanDto[]>(this.baseUrl);
  }

  /** Get plans for a specific day */
  getByDate(date: string): Observable<OperationPlanDto[]> {
    const params = new HttpParams().set('date', date);
    return this.http.get<OperationPlanDto[]>(this.baseUrl, { params });
  }

  /** Search by date range and/or vessel */
  search(filters: {
    startDate?: string;
    endDate?: string;
    vesselIdentifier?: string;
    sortBy?: 'startTime' | 'vessel' | 'totalDelay';
    order?: 'asc' | 'desc';
  }): Observable<OperationPlanDto[]> {

    let params = new HttpParams();

    if (filters.startDate) {
      params = params.set('startDate', filters.startDate);
    }

    if (filters.endDate) {
      params = params.set('endDate', filters.endDate);
    }

    if (filters.vesselIdentifier) {
      params = params.set('vessel', filters.vesselIdentifier);
    }

    if (filters.sortBy) {
      params = params.set('sortBy', filters.sortBy);
    }

    if (filters.order) {
      params = params.set('order', filters.order);
    }

    return this.http.get<OperationPlanDto[]>(this.baseUrl, { params });
  }
}
