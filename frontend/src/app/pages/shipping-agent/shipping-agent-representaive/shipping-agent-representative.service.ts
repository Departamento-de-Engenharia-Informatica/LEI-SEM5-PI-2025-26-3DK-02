import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from '../../../../environments/environment';

export interface ShippingAgentRepresentativeDto {
  id?: string;
  citizenId: string;
  name: string;
  nationality: string;
  email: string;
  phoneNumber: number;
  active?: boolean;
}

export interface CreatingShippingAgentRepresentativeDto {
  citizenId: string;
  name: string;
  nationality: string;
  email: string;
  phoneNumber: number;
}

@Injectable({ providedIn: 'root' })
export class ShippingAgentRepresentativeService {
  private baseUrl = environment.apiUrl + '/api/ShippingAgentRepresentative';

  constructor(private http: HttpClient) {}

  /** Get all active representatives */
  getAll(): Observable<ShippingAgentRepresentativeDto[]> {
    return this.http.get<ShippingAgentRepresentativeDto[]>(this.baseUrl);
  }

  /** Get representative by ID */
  getById(id: string): Observable<ShippingAgentRepresentativeDto> {
    return this.http.get<ShippingAgentRepresentativeDto>(`${this.baseUrl}/${id}`);
  }

  /** Create a new representative */
  create(dto: CreatingShippingAgentRepresentativeDto): Observable<ShippingAgentRepresentativeDto> {
    return this.http.post<ShippingAgentRepresentativeDto>(this.baseUrl, dto);
  }

  /** Inactivate representative */
  inactivate(id: string): Observable<ShippingAgentRepresentativeDto> {
    return this.http.delete<ShippingAgentRepresentativeDto>(`${this.baseUrl}/${id}`);
  }

  /** Update name */
  updateName(id: string, newName: string): Observable<ShippingAgentRepresentativeDto> {
    return this.http.patch<ShippingAgentRepresentativeDto>(`${this.baseUrl}/${id}/name`, { newName });
  }

  /** Update citizen ID */
  updateCitizenId(id: string, newCitizenId: string): Observable<ShippingAgentRepresentativeDto> {
    return this.http.patch<ShippingAgentRepresentativeDto>(`${this.baseUrl}/${id}/citizenid`, { newCitizenId });
  }

  /** Update nationality */
  updateNationality(id: string, newNationality: string): Observable<ShippingAgentRepresentativeDto> {
    return this.http.patch<ShippingAgentRepresentativeDto>(`${this.baseUrl}/${id}/nationality`, { newNationality });
  }

  /** Update email */
  updateEmail(id: string, newEmail: string): Observable<ShippingAgentRepresentativeDto> {
    return this.http.patch<ShippingAgentRepresentativeDto>(`${this.baseUrl}/${id}/email`, { newEmail });
  }

  /** Update phone number (optional if you add this endpoint later) */
  updatePhoneNumber(id: string, newPhoneNumber: number): Observable<ShippingAgentRepresentativeDto> {
    return this.http.patch<ShippingAgentRepresentativeDto>(`${this.baseUrl}/${id}/phonenumber`, { newPhoneNumber });
  }
}
