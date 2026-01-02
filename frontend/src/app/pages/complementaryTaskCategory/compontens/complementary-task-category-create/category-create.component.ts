import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute } from '@angular/router';

import { ComplementaryTaskCategoryService } from '../../services/complementary-task-category.service.ts';
import { CreatingComplementaryTaskCategoryDTO } from '../../models/complementary-task-category.dto';

@Component({
  selector: 'app-category-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './category-create.component.html',
  styleUrls: ['./category-create.component.scss']
})
export class CategoryCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(ComplementaryTaskCategoryService);
  private router = inject(Router);

  loading = false;
  error: string | null = null;

  private route = inject(ActivatedRoute);
  isEditMode = false;
  categoryId: string | null = null;

  private codePattern = /^[A-Z]{3}\d{3}$/;

  form = this.fb.group({
    code: ['', [Validators.required, Validators.pattern(this.codePattern)]],
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required]],
    defaultDuration: [''],
    expectedImpact: ['']
  });

  ngOnInit(): void {
    this.categoryId = this.route.snapshot.paramMap.get('id');

    if (this.categoryId) {
      this.isEditMode = true;
      this.loadCategoryData(this.categoryId);
    }
  }

  loadCategoryData(id: string): void {
    this.loading = true;
    this.categoryService.getCategoryById(id).subscribe({
      next: (category) => {
        this.form.patchValue(category);
        this.form.get('code')?.disable();
        this.loading = false;
      },
      error: () => {
        this.error = 'Erro ao carregar dados da categoria.';
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/complementary-task-categories']);
  }

  submit(): void {
    if (this.form.invalid || !this.categoryId && this.isEditMode) return;

    this.loading = true;

    const formValue = this.form.getRawValue();

    const payload: CreatingComplementaryTaskCategoryDTO & { id?: string } = {
      id: this.categoryId ?? undefined,
      code: formValue.code!,
      name: formValue.name!,
      description: formValue.description!,
      defaultDuration: formValue.defaultDuration ?? undefined,
      expectedImpact: formValue.expectedImpact ?? undefined
    };

    const request = this.isEditMode
      ? this.categoryService.updateCategory(payload as CreatingComplementaryTaskCategoryDTO & { id: string })
      : this.categoryService.createCategory(payload);

    request.subscribe({
      next: () => this.router.navigate(['/complementary-task-categories']),
      error: () => {
        this.loading = false;
        this.error = 'Erro ao processar a operação.';
      }
    });
  }


}
