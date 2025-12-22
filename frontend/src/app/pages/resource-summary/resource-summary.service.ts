import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ResourceSummary {
  resourceType: string;
  resourceId: string;
  totalAllocatedTime: number;
  numberOfOperations: number;
}

@Injectable({ providedIn: 'root' })
export class ResourceSummaryService {

  constructor(private http: HttpClient) {}

  getSummary(
    resourceType: string,
    resourceId: string,
    startDate: string,
    endDate: string
  ): Observable<ResourceSummary> {
    return this.http.get<ResourceSummary>(
      '/api/operation-plans/resource-summary',
      { params: { resourceType, resourceId, startDate, endDate } }
    );
  }
}
