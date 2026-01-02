import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  ComplementaryTaskCategoryDto,
  CreatingComplementaryTaskCategoryDTO
} from '../models/complementary-task-category.dto';

@Injectable({ providedIn: 'root' })
export class ComplementaryTaskCategoryService {

  private base = 'http://localhost:4000/api/complementary-task-categories';

  constructor(private http: HttpClient) {}

// Trás todas as categorias existentes, ou apenas as que correspondem ao nome fornecido, caso seja fornecido
  getCategories(name?: string): Observable<ComplementaryTaskCategoryDto[]> {
    let params = new HttpParams();

    if (name) {
      return this.http.get<ComplementaryTaskCategoryDto[]>(`${this.base}/search`, {
        params: params.set('name', name)
      });
    }

    return this.http.get<ComplementaryTaskCategoryDto[]>(this.base);
  }

// Obtém uma categoria específica pelo seu código único
  getCategoryByCode(code: string): Observable<ComplementaryTaskCategoryDto> {
    return this.http.get<ComplementaryTaskCategoryDto>(`${this.base}/code/${code}`);
  }

//Cria uma nova categoria
  createCategory(dto: CreatingComplementaryTaskCategoryDTO): Observable<ComplementaryTaskCategoryDto> {
    return this.http.post<ComplementaryTaskCategoryDto>(this.base, dto);
  }

// Obtém uma categoria específica pelo seu ID interno (usado no ngOnInit do CreateComponent)
  getCategoryById(id: string): Observable<ComplementaryTaskCategoryDto> {
    return this.http.get<ComplementaryTaskCategoryDto>(`${this.base}/${id}`);
  }

// Atualiza uma categoria existente via pedido PUT direcionado ao ID específico
  updateCategory(id: string, dto: CreatingComplementaryTaskCategoryDTO): Observable<ComplementaryTaskCategoryDto> {
    return this.http.put<ComplementaryTaskCategoryDto>(`${this.base}/${id}`, dto);
  }
}
