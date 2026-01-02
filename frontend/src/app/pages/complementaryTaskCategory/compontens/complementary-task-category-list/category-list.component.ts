import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ComplementaryTaskCategoryService } from '../../services/complementary-task-category.service.ts';
import { ComplementaryTaskCategoryDto } from '../../models/complementary-task-category.dto';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTooltipModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.scss']
})
export class CategoryListComponent implements OnInit {
  private categoryService = inject(ComplementaryTaskCategoryService);
  private router = inject(Router);

  categories: ComplementaryTaskCategoryDto[] = [];
  loading = false;
  error: string | null = null;

  filterName = '';

  displayedColumns: string[] = [
    'code',
    'name',
    'description',
    'duration',
    'impact',
    'actions'
  ];

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.error = null;

    this.categoryService.getCategories(this.filterName).subscribe({
      next: (data) => {
        console.log('Resultados da pesquisa:', data);
        this.categories = data || [];
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Erro ao carregar categorias de tarefas.';
        this.loading = false;
      }
    });
  }

  clearFilters(): void {
    this.filterName = '';
    this.loadCategories();
  }

  onCreateNew(): void {
    this.router.navigate(['/complementary-task-categories/create']);
  }

  onEdit(category: ComplementaryTaskCategoryDto): void {
    this.router.navigate(['/complementary-task-categories/edit', category.id]);
  }
}
