import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDataDto, UserDataRequestDto, RectifyDataRequest } from '../models/data-rights.dto';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DataRightsService {
  private base = environment.apiUrl + 'data-rights';

  constructor(private http: HttpClient) {}

  // Cabeçalhos com JWT
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('accessToken') || '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  // Email do usuário logado
  private getUserEmail(): string {
    return localStorage.getItem('email') || '';
  }

  // Retificar dados do usuário
  rectifyData(dto: RectifyDataRequest): Observable<{message: string, data: UserDataDto}> {
    const payload = { ...dto, email: this.getUserEmail() };
    return this.http.put<{message: string, data: UserDataDto}>(`${this.base}/rectify`, payload, {
      headers: this.getHeaders()
    });
  }

  // Histórico de pedidos
  getMyHistory(): Observable<UserDataRequestDto[]> {
    const email = this.getUserEmail();
    return this.http.get<UserDataRequestDto[]>(`${this.base}/my-history?email=${email}`, {
      headers: this.getHeaders()
    });
  }

  // Exportar dados (download JSON)
  exportMyData(): void {
    const email = this.getUserEmail();
    this.http.get(`${this.base}/export?email=${email}`, {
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

  // Deletar conta
  deleteAccount(): Observable<{message: string}> {
    const email = this.getUserEmail();
    return this.http.delete<{message: string}>(`${this.base}/delete-account?email=${email}`, {
      headers: this.getHeaders()
    });
  }
}
