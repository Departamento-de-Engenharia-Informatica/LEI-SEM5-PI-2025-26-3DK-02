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
import { ComplementaryTaskCategoryService } from '../../../complementaryTaskCategory/services/complementary-task-category.service';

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
  private categoryService = inject(ComplementaryTaskCategoryService);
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
    this.categoryService.getCategories().subscribe({ next: (c: ComplementaryTaskCategoryDto[]) => this.categories = c, error: () => this.categories = [] });
  }

  loadTask(id: string): void {
    this.loading = true;
    this.taskService.getById(id).subscribe({
      next: (t: ComplementaryTaskDto) => {
        // convert ISO timestamps from backend to the format accepted by <input type="datetime-local">: YYYY-MM-DDTHH:mm
        const toLocalInput = (iso?: string) => {
          if (!iso) return '';
          const d = new Date(iso);
          if (isNaN(d.getTime())) return '';
          const pad = (n: number) => n.toString().padStart(2, '0');
          const yyyy = d.getFullYear();
          const mm = pad(d.getMonth() + 1);
          const dd = pad(d.getDate());
          const hh = pad(d.getHours());
          const min = pad(d.getMinutes());
          return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
        };

        const formValue: any = { ...t };
        formValue.startTime = toLocalInput(t.startTime);
        formValue.endTime = t.endTime ? toLocalInput(t.endTime) : '';
        this.form.patchValue(formValue);
        this.loading = false;
      },
      error: () => { this.error = 'Erro ao carregar tarefa'; this.loading = false; }
    });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    // convert datetime-local inputs back to ISO before sending to API
    const convertToISO = (local?: string) => {
      if (!local) return undefined;
      // the local string is like 'YYYY-MM-DDTHH:mm' - creating a Date will treat it as local time
      const d = new Date(local);
      return isNaN(d.getTime()) ? undefined : d.toISOString();
    };

    const raw = this.form.value as any;
    const payload: CreatingComplementaryTaskDTO & { id?: string } = {
      vesselVisitId: raw.vesselVisitId,
      categoryId: raw.categoryId,
      title: raw.title,
      description: raw.description,
      startTime: convertToISO(raw.startTime) as string,
      endTime: convertToISO(raw.endTime) as string | undefined,
      runsInParallel: !!raw.runsInParallel
    };
    if (this.isEditMode && this.id) payload.id = this.id;

    const obs = this.isEditMode ? this.taskService.update(payload as any) : this.taskService.create(payload as CreatingComplementaryTaskDTO);
    obs.subscribe({ next: () => this.router.navigate(['/complementary-tasks']), error: () => { this.error = 'Erro ao salvar'; this.loading = false; } });
  }

  cancel(): void {
    this.router.navigate(['/complementary-tasks']);
  }
}
