// ...new file content...
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface MissingVvnDto {
  id: string;
  eta: string;
  etd: string;
  vesselsDto?: any[];
  shippingAgentRepresentativeId?: string;
  status?: string;
  assignedDockId?: string;
}

export interface RegenerateRequest {
  date: string;
  algorithmId?: string;
  authorId?: string;
  overwrite: boolean;
}

@Injectable({ providedIn: 'root' })
export class OperationPlanService {
  private base = environment.apiUrl + 'api/OperationPlans';
  private vvnBase = environment.apiUrl + 'api/VesselVisitNotifications';

  constructor(private http: HttpClient) {}

  getMissingVVNs(start?: string, end?: string): Observable<MissingVvnDto[]> {
    let url = `${this.vvnBase}/missing`;
    const params: string[] = [];
    if (start) params.push(`start=${encodeURIComponent(start)}`);
    if (end) params.push(`end=${encodeURIComponent(end)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get<MissingVvnDto[]>(url);
  }

  regenerateForDate(req: RegenerateRequest) {
    return this.http.post(`${this.base}/regenerate`, req);
  }
}

