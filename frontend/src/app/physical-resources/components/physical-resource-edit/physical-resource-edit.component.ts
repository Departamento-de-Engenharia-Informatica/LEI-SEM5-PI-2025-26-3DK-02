import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PhysicalResourceService, PhysicalResourceDto } from '../../services/physical-resources.services';

@Component({
  selector: 'app-physical-resource-edit',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  templateUrl: './physical-resource-edit.component.html',
  styleUrls: ['./physical-resource-edit.component.scss']
})
export class PhysicalResourceEditComponent implements OnInit {
  form!: FormGroup;
  resourceId!: string;
  resourceTypes = ['Crane (Fixed)', 'Crane (Mobile)', 'Truck', 'Equipment'];

  constructor(
    private fb: FormBuilder,
    private service: PhysicalResourceService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.resourceId = this.route.snapshot.paramMap.get('id')!;
    this.form = this.fb.group({
      code: [{ value: '', disabled: true }],
      description: ['', Validators.required],
      type: ['', Validators.required],
      operationalCapacity: ['', [Validators.required, Validators.min(1)]],
      assignedAreaId: [''],
      setupTimeMinutes: [''],
      requiredQualifications: [''],
      status: ['', Validators.required]
    });

    this.loadResource();
  }

  loadResource(): void {
    this.service.getById(this.resourceId).subscribe({
      next: (res) => this.form.patchValue(res),
      error: (err) => {
        console.error(err);
        this.snackBar.open('Failed to load resource data.', 'Close', { duration: 3000 });
        this.router.navigate(['/physical-resources']);
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const updated = {
        id: this.resourceId,
        ...this.form.getRawValue(),
        requiredQualifications: this.form.value.requiredQualifications
        ? this.form.value.requiredQualifications.split(',').map((q: string) => q.trim())
        : []
    };

    this.service.update(this.resourceId, updated).subscribe({

      next: () => {
        this.snackBar.open('Resource updated successfully!', 'Close', { duration: 3000 });
        this.router.navigate(['/physical-resources']);
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Error updating resource.', 'Close', { duration: 3000 });
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/physical-resources']);
  }
}
