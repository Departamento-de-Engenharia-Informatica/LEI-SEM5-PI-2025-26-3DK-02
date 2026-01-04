import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDataDto, UserDataRequestDto, RectifyDataRequest } from '../models/data-rights.dto';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DataRightsService {
  private base = environment.apiUrl + 'data-rights';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('accessToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  rectifyData(dto: RectifyDataRequest): Observable<{message: string, data: UserDataDto}> {
    return this.http.put<{message: string, data: UserDataDto}>(
      `${this.base}/rectify`,
      dto,
      { headers: this.getHeaders() }
    );
  }

  getMyHistory(): Observable<UserDataRequestDto[]> {
    return this.http.get<UserDataRequestDto[]>(
      `${this.base}/my-history`,
      { headers: this.getHeaders() }
    );
  }

  exportMyData(): void {
    this.http.get(`${this.base}/export`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    }).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `meus_dados_${new Date().getTime()}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => console.error('Erro no download:', err)
    });
  }

  deleteAccount(): Observable<{message: string}> {
    return this.http.delete<{message: string}>(
      `${this.base}/delete-account`,
      { headers: this.getHeaders() }
    );
  }
}
