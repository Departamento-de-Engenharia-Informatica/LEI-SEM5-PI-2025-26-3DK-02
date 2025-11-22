import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

// ----------------------------
// DTO INTERFACES
// ----------------------------
export interface PersonInfoDto {
  name: string;
  citizenId: string;
  nationality: string;
  avaiable: boolean;
}

export interface CreatePersonInfoDto {
  name: string;
  citizenId: string;
  nationality: string;
}

export interface UpdatePersonInfoDto {
  name: string;
  nationality: string;
  avaiable: boolean;
}

// ----------------------------
// SERVICE
// ----------------------------
@Injectable({
  providedIn: 'root'
})
export class PersonInfoService {

  private baseUrl = environment.apiUrl + '/api/PersonalInfo';

  constructor(private http: HttpClient) {}

  // GET ALL
  getAll(): Observable<PersonInfoDto[]> {
    return this.http.get<PersonInfoDto[]>(this.baseUrl);
  }

  // GET BY ID
  getById(id: string): Observable<PersonInfoDto> {
    return this.http.get<PersonInfoDto>(`${this.baseUrl}/${id}`);
  }

  // CREATE
  create(dto: CreatePersonInfoDto): Observable<PersonInfoDto> {
    return this.http.post<PersonInfoDto>(this.baseUrl, dto);
  }

  // UPDATE
  update(id: string, dto: UpdatePersonInfoDto): Observable<PersonInfoDto> {
    return this.http.put<PersonInfoDto>(`${this.baseUrl}/${id}`, dto);
  }

  // DELETE
  delete(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
