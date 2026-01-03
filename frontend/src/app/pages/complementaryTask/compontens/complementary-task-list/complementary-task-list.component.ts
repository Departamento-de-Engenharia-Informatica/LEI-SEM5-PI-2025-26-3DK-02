import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';

import { ComplementaryTaskService } from '../../services/complementary-task.service';
import { ComplementaryTaskDto } from '../../models/complementary-task.dto';

@Component({
  selector: 'app-complementary-task-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatTableModule],
  templateUrl: './complementary-task-list.component.html',
  styleUrls: ['./complementary-task-list.component.scss']
})
export class ComplementaryTaskListComponent implements OnInit {
  private taskService = inject(ComplementaryTaskService);
  private router = inject(Router);

  tasks: ComplementaryTaskDto[] = [];
  displayedColumns = ['title','categoryId','startTime','endTime','runsInParallel','actions'];
  loading = false;
  error: string | null = null;

  ngOnInit(): void {
    // Removed automatic load on init so the user must click "Pesquisar" to GET tasks.
    // this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.error = null;
    this.taskService.getAll().subscribe({
      next: (data: ComplementaryTaskDto[] | null) => { this.tasks = data || []; this.loading = false; },
      error: (_err: any) => { this.error = 'Erro ao carregar tarefas.'; this.loading = false; }
    });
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
