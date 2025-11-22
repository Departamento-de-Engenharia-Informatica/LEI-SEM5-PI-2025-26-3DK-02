import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import {environment} from '../../environments/environment';

@Injectable({ providedIn: "root" })
export class Port3DApiService {

private baseUrl= environment.apiUrl + '/api/port3d';

  constructor(private http: HttpClient) {}

  getVessels() {
    return this.http.get<any[]>(`${this.baseUrl}/vessels`);
  }

  getDocks() {
    return this.http.get<any[]>(`${this.baseUrl}/docks`);
  }

  getStorageAreas() {
    return this.http.get<any[]>(`${this.baseUrl}/storageareas`);
  }


}
