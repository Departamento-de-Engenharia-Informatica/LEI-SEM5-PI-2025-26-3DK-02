import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDataDto, UserDataRequestDto, RectifyDataRequest } from '../models/data-rights.dto';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DataRightsService {
  private base = 'http://localhost:5000/api/DataRights';

  constructor(private http: HttpClient) {}

  // Retificar Dados
  rectifyData(dto: RectifyDataRequest): Observable<{message: string, data: UserDataDto}> {
    return this.http.put<{message: string, data: UserDataDto}>(`${this.base}/rectify`, dto);
  }

  // Histórico
  getMyHistory(email: string): Observable<UserDataRequestDto[]> {
    return this.http.get<UserDataRequestDto[]>(`${this.base}/my-history?email=${email}`);
  }

  // Exportar Dados
  exportMyData(email: string): void {
    this.http.get(`${this.base}/export?email=${email}`, { responseType: 'blob' })
      .subscribe((blob: Blob | MediaSource) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `meus_dados_${new Date().getTime()}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
      }, err => console.error('Erro no download:', err));
  }

  // Eliminar Conta
  deleteAccount(email: string): Observable<{message: string}> {
    return this.http.delete<{message: string}>(`${this.base}/delete-account?email=${email}`);
  }
}
