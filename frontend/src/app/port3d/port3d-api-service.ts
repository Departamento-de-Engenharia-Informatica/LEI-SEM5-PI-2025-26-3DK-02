import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class Port3DApiService {

  // Usar caminho relativo para development proxy e para os assets que chamam /api/port3d
  private baseUrl = '/api/port3d';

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

  getVesselStatuses() {
    return this.http.get<any[]>(`${this.baseUrl}/vessels/status`);
  }

}
