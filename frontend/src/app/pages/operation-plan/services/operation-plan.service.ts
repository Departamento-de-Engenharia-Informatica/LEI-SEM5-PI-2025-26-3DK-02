import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  OperationPlanDTO,
  CreateOperationPlanDTO,
  UpdateOperationPlanDTO,
  MissingPlanVVN
} from '../models/operation-plan.dto';

@Injectable({
  providedIn: 'root'
})
export class OperationPlanService {

  private baseUrl: string;

  constructor(private http: HttpClient) {

    // Usa o backend OEM (porta 4000)
    const apiUrl = environment.apiOEMUrl.endsWith('/')
      ? environment.apiOEMUrl.slice(0, -1)
      : environment.apiOEMUrl;

    this.baseUrl = `${apiUrl}/operation-plans`;
  }

  getAll(): Observable<OperationPlanDTO[]> {
    return this.http.get<OperationPlanDTO[]>(this.baseUrl);
  }

  getByDateRange(startDate: string, endDate: string): Observable<OperationPlanDTO[]> {
    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);

    return this.http.get<OperationPlanDTO[]>(`${this.baseUrl}/range`, { params });
  }

  getByVessel(vesselIdentifier: string): Observable<OperationPlanDTO[]> {
    return this.http.get<OperationPlanDTO[]>(`${this.baseUrl}/vessel/${vesselIdentifier}`);
  }

  getMissingPlans(date?: string): Observable<MissingPlanVVN[]> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);

    return this.http.get<MissingPlanVVN[]>(`${this.baseUrl}/missing`, { params });
  }

  create(plan: CreateOperationPlanDTO): Observable<OperationPlanDTO> {
    return this.http.post<OperationPlanDTO>(this.baseUrl, plan);
  }

  update(id: string, plan: UpdateOperationPlanDTO): Observable<OperationPlanDTO> {
    return this.http.put<OperationPlanDTO>(`${this.baseUrl}/${id}`, plan);
  }
}
