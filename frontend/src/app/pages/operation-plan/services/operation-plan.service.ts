import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
 import { environment } from '../../../../environments/environment';

export interface OperationPlan {
  id: string;
  date: string;
  algorithm?: string;
  totalDelay?: number;
  operations?: any[];
  vesselIdentifier?: string;
  status?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OperationPlanService {



private baseUrl = `${environment.oemUrl}/operation-plans`;


  constructor(private http: HttpClient) {}

  /* =========================
   * CREATE
   * ========================= */
  create(plan: any): Observable<OperationPlan> {
    return this.http.post<OperationPlan>(this.baseUrl, plan);
  }

  /* =========================
   * UPDATE
   * ========================= */
  update(
    id: string,
    payload: {
      date?: string;
      algorithm?: string;
      totalDelay?: number;
      operations?: any[];
      updatedBy?: string;
      changeReason: string;
    }
  ): Observable<OperationPlan> {
    return this.http.put<OperationPlan>(
      `${this.baseUrl}/${id}`,
      payload
    );
  }

  /* =========================
   * GET ALL
   * ========================= */
  getAll(): Observable<OperationPlan[]> {
    return this.http.get<OperationPlan[]>(this.baseUrl);
  }

  /* =========================
   * GET BY DATE (single date)
   * ========================= */
  getByDate(date: string): Observable<OperationPlan[]> {
    return this.http.get<OperationPlan[]>(
      `${this.baseUrl}/date/${date}`
    );
  }

  /* =========================
   * GET BY DATE RANGE
   * ========================= */
  getByDateRange(
    startDate: string,
    endDate: string
  ): Observable<OperationPlan[]> {

    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);

    return this.http.get<OperationPlan[]>(
      `${this.baseUrl}/date-range`,
      { params }
    );
  }

  /* =========================
   * GET BY VESSEL IDENTIFIER
   * (IMPORTANT FIX)
   * ========================= */
  getByVesselIdentifier(
    vesselIdentifier: string
  ): Observable<OperationPlan[]> {

    return this.http.get<OperationPlan[]>(
      `${this.baseUrl}/vessel/${encodeURIComponent(vesselIdentifier)}`
    );
  }

  /* =========================
   * GET VVNs WITHOUT OPERATION PLAN
   * ========================= */
  getVVNsWithoutOperationPlan(
    date?: string
  ): Observable<any[]> {

    let params = new HttpParams();
    if (date) {
      params = params.set('date', date);
    }

    return this.http.get<any[]>(
      `${this.baseUrl}/vvns-without-operation-plan`,
      { params }
    );
  }

  getMissingPlans() {
  return this.getVVNsWithoutOperationPlan();
}

  /* =========================
   * REGENERATE FOR DATE
   * ========================= */
  regenerateForDate(payload: {
    date: string;
    algorithm?: string;
    overwrite?: boolean;
    author?: string;
  }): Observable<any> {

    return this.http.post<any>(
      `${this.baseUrl}/regenerate`,
      payload
    );
  }
}
