import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { ComplementaryTaskService } from '../../services/complementary-task.service';
import { CreatingComplementaryTaskDTO, ComplementaryTaskDto } from '../../models/complementary-task.dto';
import { ComplementaryTaskCategoryDto } from '../../../complementaryTaskCategory/models/complementary-task-category.dto';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-complementary-task-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule, MatCheckboxModule, MatSelectModule],
  templateUrl: './complementary-task-create.component.html',
  styleUrls: ['./complementary-task-create.component.scss']
})
export class ComplementaryTaskCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private taskService = inject(ComplementaryTaskService);
  private http = inject(HttpClient);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEditMode = false;
  id: string | null = null;
  categories: ComplementaryTaskCategoryDto[] = [];
  loading = false;
  error: string | null = null;

  form = this.fb.group({
    vesselVisitId: ['', Validators.required],
    categoryId: ['', Validators.required],
    title: ['', Validators.required],
    description: [''],
    startTime: ['', Validators.required],
    endTime: [''],
    runsInParallel: [true]
  });

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) this.isEditMode = true;
    this.loadCategories();
    if (this.isEditMode && this.id) this.loadTask(this.id);
  }

  loadCategories(): void {
    this.http.get<ComplementaryTaskCategoryDto[]>(environment.apiUrl + 'complementary-task-categories')
      .subscribe({ next: (c: ComplementaryTaskCategoryDto[]) => this.categories = c, error: () => this.categories = [] });
  }

  loadTask(id: string): void {
    this.loading = true;
    this.taskService.getById(id).subscribe({
      next: (t: ComplementaryTaskDto) => { this.form.patchValue(t); this.loading = false; },
      error: () => { this.error = 'Erro ao carregar tarefa'; this.loading = false; }
    });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    const payload: CreatingComplementaryTaskDTO & { id?: string } = { ...(this.form.value as CreatingComplementaryTaskDTO) };
    if (this.isEditMode && this.id) payload.id = this.id;

    const obs = this.isEditMode ? this.taskService.update(payload as any) : this.taskService.create(payload as CreatingComplementaryTaskDTO);
    obs.subscribe({ next: () => this.router.navigate(['/complementary-tasks']), error: () => { this.error = 'Erro ao salvar'; this.loading = false; } });
  }

  cancel(): void {
    this.router.navigate(['/complementary-tasks']);
  }
}
