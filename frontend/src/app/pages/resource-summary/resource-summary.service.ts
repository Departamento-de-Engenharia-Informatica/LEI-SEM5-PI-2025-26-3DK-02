import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from '../../../environments/environment';
import { ResourceSummary } from './resource-summary.model';

@Injectable({ providedIn: 'root' })
export class ResourceSummaryService {

  private baseUrl = environment.apiUrl + 'api/resource-summary';

  constructor(private http: HttpClient) {}

  getSummary(
    resourceType: string,
    resourceId: string,
    startDate: string,
    endDate: string
  ): Observable<ResourceSummary> {
    return this.http.get<ResourceSummary>(
      this.baseUrl,
      { params: { resourceType, resourceId, startDate, endDate } }
    );
  }
}
