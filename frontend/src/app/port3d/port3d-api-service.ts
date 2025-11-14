import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class Port3DApiService {

  private baseUrl = "http://localhost:5001/api/port3d";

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
