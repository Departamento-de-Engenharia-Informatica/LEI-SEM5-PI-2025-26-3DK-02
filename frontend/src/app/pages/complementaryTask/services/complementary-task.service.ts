import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ComplementaryTaskDto, CreatingComplementaryTaskDTO } from '../models/complementary-task.dto';

@Injectable({ providedIn: 'root' })
export class ComplementaryTaskService {
  private base = environment.oemUrl + '/complementary-tasks';

  constructor(private http: HttpClient) {}

  create(dto: CreatingComplementaryTaskDTO): Observable<ComplementaryTaskDto> {
    return this.http.post<ComplementaryTaskDto>(this.base, dto);
  }

  getAll(): Observable<ComplementaryTaskDto[]> {
    return this.http.get<ComplementaryTaskDto[]>(this.base);
  }

  getById(id: string): Observable<ComplementaryTaskDto> {
    return this.http.get<ComplementaryTaskDto>(`${this.base}/${id}`);
  }

  getByVvnId(vvnId: string): Observable<ComplementaryTaskDto[]> {
    return this.http.get<ComplementaryTaskDto[]>(`${this.base}/vvn/${vvnId}`);
  }

  update(dto: CreatingComplementaryTaskDTO & { id: string }): Observable<ComplementaryTaskDto> {
    return this.http.put<ComplementaryTaskDto>(this.base, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
