import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';

import { ComplementaryTaskService } from '../../services/complementary-task.service';
import { ComplementaryTaskDto } from '../../models/complementary-task.dto';
import { ComplementaryTaskCategoryService } from '../../../complementaryTaskCategory/services/complementary-task-category.service';
import { ComplementaryTaskCategoryDto } from '../../../complementaryTaskCategory/models/complementary-task-category.dto';

@Component({
  selector: 'app-complementary-task-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatTableModule, FormsModule, MatFormFieldModule, MatInputModule, MatIconModule, MatTooltipModule, MatSelectModule],
  templateUrl: './complementary-task-list.component.html',
  styleUrls: ['./complementary-task-list.component.scss']
})
export class ComplementaryTaskListComponent implements OnInit {
  private taskService = inject(ComplementaryTaskService);
  private categoryService = inject(ComplementaryTaskCategoryService);
  private router = inject(Router);

  tasks: ComplementaryTaskDto[] = [];
  displayedColumns = ['title','categoryId','startTime','endTime','runsInParallel','actions'];
  loading = false;
  error: string | null = null;

  // Filters
  filterTitle: string = '';
  // selected category id (from the mat-select)
  selectedCategoryId: string = '';

  // categories loaded from backend for the select
  categories: ComplementaryTaskCategoryDto[] = [];

  ngOnInit(): void {
    // Removed automatic load on init so the user must click "Pesquisar" to GET tasks.
    // this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.error = null;

    const runLoad = () => {
      this.taskService.getAll().subscribe({
        next: (data: ComplementaryTaskDto[] | null) => {
          this.tasks = data || [];
          // try populate categoryName for nicer display when categories are loaded
          this.tasks.forEach(t => {
            const cat = this.categories.find(c => c.id === t.categoryId || c.code === t.categoryId);
            if (cat) {
              (t as any).categoryName = cat.name;
            }
          });
          this.loading = false;
        },
        error: (_err: any) => { this.error = 'Erro ao carregar tarefas.'; this.loading = false; }
      });
    };

    if (!this.categories.length) {
      // load categories first, then tasks
      this.categoryService.getCategories().subscribe({
        next: (cats) => { this.categories = cats || []; runLoad(); },
        error: (_err) => { this.error = 'Erro ao carregar categorias.'; this.loading = false; }
      });
    } else {
      runLoad();
    }
  }

  // Search helpers: if tasks aren't loaded yet, load them first
  searchByTitle(): void {
    if (!this.tasks.length) this.loadTasks();
    // template uses getFilteredTasks() which reads filterTitle
  }

  searchByCategory(): void {
    if (!this.tasks.length) this.loadTasks();
    // the selectedCategoryId is applied by getFilteredTasks()
  }

  clearFilters(): void {
    this.filterTitle = '';
    this.selectedCategoryId = '';
  }

  getFilteredTasks(): ComplementaryTaskDto[] {
    let result = this.tasks || [];
    const title = (this.filterTitle || '').trim().toLowerCase();
    const catId = (this.selectedCategoryId || '').trim();

    if (title) {
      result = result.filter(t => (t.title || '').toLowerCase().includes(title));
    }

    if (catId) {
      result = result.filter(t => (t.categoryId || '').toLowerCase() === catId.toLowerCase());
    }

    return result;
  }

  onCreate(): void {
    this.router.navigate(['/complementary-tasks/create']);
  }

  onEdit(t: ComplementaryTaskDto): void {
    this.router.navigate(['/complementary-tasks/edit', t.id]);
  }

  onDelete(t: ComplementaryTaskDto): void {
    if (!confirm('Remover tarefa complementar?')) return;
    this.taskService.delete(t.id).subscribe({ next: () => this.loadTasks(), error: (_e: any) => alert('Erro ao remover') });
  }
}
