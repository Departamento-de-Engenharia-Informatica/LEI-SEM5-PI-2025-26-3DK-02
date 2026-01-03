import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { FormsModule } from '@angular/forms';

import { ComplementaryTaskService } from '../../services/complementary-task.service';
import { ComplementaryTaskDto } from '../../models/complementary-task.dto';
import { ComplementaryTaskCategoryService } from '../../../complementaryTaskCategory/services/complementary-task-category.service';
import { ComplementaryTaskCategoryDto } from '../../../complementaryTaskCategory/models/complementary-task-category.dto';

@Component({
  selector: 'app-complementary-task-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatTableModule, FormsModule],
  templateUrl: './complementary-task-list.component.html',
  styleUrls: ['./complementary-task-list.component.scss']
})
export class ComplementaryTaskListComponent implements OnInit {
  private taskService = inject(ComplementaryTaskService);
  private router = inject(Router);
  private categoryService = inject(ComplementaryTaskCategoryService);

  tasks: ComplementaryTaskDto[] = [];
  filteredTasks: ComplementaryTaskDto[] = [];
  displayedColumns = ['title','categoryId','startTime','endTime','runsInParallel','actions'];
  loading = false;
  error: string | null = null;
  viewMode: 'table' | 'timeline' = 'table';
  categoriesMap: Record<string,string> = {};

  // Filters (simple client-side)
  filterVvn: string = '';
  filterStart?: string;
  filterEnd?: string;
  filterStatus: 'all'|'ongoing'|'completed' = 'all';

  // Helper to decide if a task is currently impacting operations
  isImpacting(t: ComplementaryTaskDto): boolean {
    try {
      const now = new Date();
      const start = new Date(t.startTime);
      const end = t.endTime ? new Date(t.endTime) : null;
      const inWindow = start <= now && (!end || now <= end);
      // impacting if not running in parallel (suspends ops) OR it's ongoing
      return !t.runsInParallel || inWindow;
    } catch {
      return !t.runsInParallel;
    }
  }

  getCategoryName(id: string): string {
    return this.categoriesMap[id] || id;
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.error = null;
    this.taskService.getAll().subscribe({
      next: (data: ComplementaryTaskDto[] | null) => { this.tasks = data || []; this.applyFilters(); this.loading = false; },
      error: (_err: any) => { this.error = 'Erro ao carregar tarefas.'; this.loading = false; }
    });
  }


  loadCategories(): void {
    this.categoryService.getCategories().subscribe({ next: (cats: ComplementaryTaskCategoryDto[]) => {
      this.categoriesMap = {};
      cats.forEach(c => this.categoriesMap[c.id] = c.name);
    }, error: () => { this.categoriesMap = {}; } });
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
  switchToTable(): void { this.viewMode = 'table'; }
  switchToTimeline(): void { this.viewMode = 'timeline'; }

  applyFilters(): void {
    const startFilter = this.filterStart ? new Date(this.filterStart) : null;
    const endFilter = this.filterEnd ? new Date(this.filterEnd) : null;
    this.filteredTasks = this.tasks.filter(t => {
      if (this.filterVvn && this.filterVvn.trim() !== '' && t.vesselVisitId !== this.filterVvn.trim()) return false;
      try {
        const s = new Date(t.startTime);
        const e = t.endTime ? new Date(t.endTime) : null;
        if (startFilter && e && e < startFilter) return false;
        if (endFilter && s && s > endFilter) return false;
      } catch {}
      if (this.filterStatus === 'ongoing') {
        const now = new Date();
        const s = new Date(t.startTime);
        const e = t.endTime ? new Date(t.endTime) : null;
        if (!(s <= now && (!e || now <= e))) return false;
      } else if (this.filterStatus === 'completed') {
        const now = new Date();
        const e = t.endTime ? new Date(t.endTime) : null;
        if (!e || e > now) return false;
      }
      return true;
    });
  }

  clearFilters(): void { this.filterVvn = ''; this.filterStart = undefined; this.filterEnd = undefined; this.filterStatus = 'all'; this.applyFilters(); }
}
