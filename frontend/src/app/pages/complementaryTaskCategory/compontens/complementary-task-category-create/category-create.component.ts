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

  private codePattern = /^[A-Z]{3}\d{3}$/;

  form = this.fb.group({
    code: ['', [Validators.required, Validators.pattern(this.codePattern)]],
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required]],
    defaultDuration: [''],
    expectedImpact: ['']
  });

  ngOnInit(): void {
  }

  goBack(): void {
    this.router.navigate(['/complementary-task-categories']);
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;

    const payload = this.form.getRawValue() as CreatingComplementaryTaskCategoryDTO;

    this.categoryService.createCategory(payload).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/complementary-task-categories']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.error || 'Erro ao criar categoria. Verifique se o código já existe.';
      }
    });
  }
}
