import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDataDto, UserDataRequestDto, RectifyDataRequest } from '../models/data-rights.dto';
import {environment} from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DataRightsService {
  private base = environment.apiUrl + 'data-rights';

  constructor(private http: HttpClient) {}

  rectifyData(dto: RectifyDataRequest): Observable<{message: string, data: UserDataDto}> {
    return this.http.put<{message: string, data: UserDataDto}>(`${this.base}/rectify`, dto);
  }

  getMyHistory(): Observable<UserDataRequestDto[]> {
    return this.http.get<UserDataRequestDto[]>(`${this.base}/my-history`);
  }

  exportMyData(): void {
    this.http.get(`${this.base}/export`, { responseType: 'blob' }).subscribe({
      next: (blob: Blob | MediaSource) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `meus_dados_${new Date().getTime()}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    });
  }

  deleteAccount(): Observable<{message: string}> {
    return this.http.delete<{message: string}>(`${this.base}/delete-account`);
  }
}
