import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ShippingAgentDto {
  id: string;
  legalName: string;
  alternativeName: string;
  address: string;
  taxNumber: string;
  representativeIds: string[];
}

export interface CreatingShippingAgentDto {
  legalName: string;
  alternativeName: string;
  address: string;
  taxNumber: string;
  representativeIds: string[],
}

@Injectable({ providedIn: 'root' })
export class ShippingAgentService {
  private baseUrl = 'http://localhost:5001/api/ShippingAgent';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ShippingAgentDto[]> {
    return this.http.get<ShippingAgentDto[]>(this.baseUrl);
  }

  getById(id: string): Observable<ShippingAgentDto> {
    return this.http.get<ShippingAgentDto>(`${this.baseUrl}/${id}`);
  }

  create(dto: CreatingShippingAgentDto): Observable<ShippingAgentDto> {
    return this.http.post<ShippingAgentDto>(`${this.baseUrl}/register`, dto);
  }

  update(id: string, dto: ShippingAgentDto): Observable<ShippingAgentDto> {
    return this.http.put<ShippingAgentDto>(`${this.baseUrl}/${id}`, dto);
  }
}
