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

  /*private baseUrl: string;

  constructor(private http: HttpClient) {
    // CORREÇÃO: Verifica se a URL do environment termina em '/' e remove-a se necessário
    const apiUrl = environment.apiUrl.endsWith('/')
      ? environment.apiUrl.slice(0, -1)
      : environment.apiUrl;

    this.baseUrl = `${apiUrl}/operation-plans`;

    // Se quiseres testar localmente, podes descomentar a linha abaixo:
    // this.baseUrl = 'http://localhost:4000/api/operation-plans';
  }*/

  private base = 'http://localhost:4000/api/operation-plans';

  constructor(private http: HttpClient) {}

  getAll(): Observable<OperationPlanDTO[]> {
    return this.http.get<OperationPlanDTO[]>(this.base);
  }

  getByDateRange(startDate: string, endDate: string): Observable<OperationPlanDTO[]> {
    const params = new HttpParams().set('startDate', startDate).set('endDate', endDate);
    return this.http.get<OperationPlanDTO[]>(`${this.base}/range`, { params });
  }

  getByVessel(vesselIdentifier: string): Observable<OperationPlanDTO[]> {
    return this.http.get<OperationPlanDTO[]>(`${this.base}/vessel/${vesselIdentifier}`);
  }

  // Busca VVNs que ainda não têm plano (para o Create)
  getMissingPlans(date?: string): Observable<MissingPlanVVN[]> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    return this.http.get<MissingPlanVVN[]>(`${this.base}/missing`, { params });
  }

  create(plan: CreateOperationPlanDTO): Observable<OperationPlanDTO> {
    return this.http.post<OperationPlanDTO>(this.base, plan);
  }

  update(id: string, plan: UpdateOperationPlanDTO): Observable<OperationPlanDTO> {
    return this.http.put<OperationPlanDTO>(`${this.base}/${id}`, plan);
  }
}
