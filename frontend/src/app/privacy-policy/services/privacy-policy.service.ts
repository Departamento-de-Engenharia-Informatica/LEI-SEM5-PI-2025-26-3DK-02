import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { PrivacyPolicyDTO } from '../models/privacy-policy.dto';

interface ApiResult<T> {
  isSuccess: boolean;
  value: T;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PrivacyPolicyService {

  private readonly apiUrl = 'http://localhost:4000/api/privacy-policy';

  constructor(private http: HttpClient) {}

  /* ===================== READ ===================== */

  getCurrentPolicy(): Observable<PrivacyPolicyDTO | null> {
    return this.http
      .get<ApiResult<PrivacyPolicyDTO | null>>(
        `${this.apiUrl}/current`
      )
      .pipe(map(res => res.value));
  }

  getPolicyHistory(): Observable<PrivacyPolicyDTO[]> {
    return this.http
      .get<ApiResult<PrivacyPolicyDTO[]>>(
        `${this.apiUrl}/history`
      )
      .pipe(map(res => res.value));
  }

  getPolicyByVersion(version: number): Observable<PrivacyPolicyDTO | null> {
    return this.http
      .get<ApiResult<PrivacyPolicyDTO | null>>(
        `${this.apiUrl}/version/${version}`
      )
      .pipe(map(res => res.value));
  }

  /* ===================== PUBLISH (ADMIN) ===================== */

  publishPolicy(content: string, createdBy: string): Observable<PrivacyPolicyDTO> {
    return this.http
      .post<ApiResult<PrivacyPolicyDTO>>(
        `${this.apiUrl}`,
        { content, createdBy }
      )
      .pipe(map(res => res.value));
  }
}
