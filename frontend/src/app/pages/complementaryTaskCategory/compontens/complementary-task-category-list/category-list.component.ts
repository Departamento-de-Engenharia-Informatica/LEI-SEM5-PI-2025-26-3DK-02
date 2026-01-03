import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ComplementaryTaskCategoryService } from '../../services/complementary-task-category.service';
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
  error: string | null = null;

  filterName = '';
  filterCode = '';

  displayedColumns: string[] = [
    'code',
    'name',
    'description',
    'duration',
    'impact',
    'actions'
  ];

  ngOnInit(): void {
    this.loadAllCategories();
  }

  loadAllCategories(): void {
    this.error = null;

    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = data || [];
      },
      error: (_err: any) => {
        this.error = 'Erro ao carregar categorias.';
      }
    });
  }

  searchByName(): void {
    const name = this.filterName.trim();
    if (!name) {
      this.loadAllCategories();
      return;
    }

    this.error = null;

    this.categoryService.getCategories(name).subscribe({
      next: (data: ComplementaryTaskCategoryDto[]) => {
        this.categories = data || [];
      },
      error: (err: any) => {
        if (err.status === 404) this.categories = [];
        else this.error = 'Erro ao carregar categorias.';
      }
    });
  }


  searchByCode(): void {
    const code = this.filterCode.trim();
    if (!code) {
      this.loadAllCategories();
      return;
    }

    this.error = null;

    this.categoryService.getCategoryByCode(code).subscribe({
      next: (data) => {
        this.categories = data ? [data] : [];
      },
      error: (err) => {
        if (err.status === 404) this.categories = [];
        else this.error = 'Erro ao carregar categorias.';
      }
    });
  }

  clearFilters(): void {
    this.filterName = '';
    this.filterCode = '';
    this.loadAllCategories();
  }

  onCreateNew(): void {
    this.router.navigate(['/complementary-task-categories/create']);
  }

  onEdit(category: ComplementaryTaskCategoryDto): void {
    this.router.navigate(['/complementary-task-categories/edit', category.id]);
  }
}
