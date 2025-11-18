import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PhysicalResourceService, CreatingPhysicalResourceDto } from '../../services/physical-resources.services';
import { StorageAreaService, StorageAreaDTO } from '../../../storage-area/services/storage-area.service';


@Component({
  selector: 'app-physical-resource-create',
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
  templateUrl: './physical-resource-create.component.html',
  styleUrls: ['./physical-resource-create.component.scss']
})
export class PhysicalResourceCreateComponent {
  storageAreas: StorageAreaDTO[] = [];
  form: FormGroup;
  resourceTypes = [
  { label: 'Crane (Fixed)', value: 'Crane' },
  { label: 'Truck', value: 'Truck' },
  { label: 'Equipment', value: 'Equipment' },
  { label: 'Other', value: 'Other' }
];

  constructor(
    private fb: FormBuilder,
    private service: PhysicalResourceService,
    private router: Router,
    private snackBar: MatSnackBar,
    private storageService: StorageAreaService,
  ) {
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9-]+$/)]],
      description: ['', Validators.required],
      type: ['', Validators.required],
      operationalCapacity: ['', [Validators.required, Validators.min(1)]],
      assignedAreaId: [''],
      setupTimeMinutes: [''],
      requiredQualifications: ['']
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dto: CreatingPhysicalResourceDto = {
      ...this.form.value,
      requiredQualifications: this.form.value.requiredQualifications
        ? this.form.value.requiredQualifications.split(',').map((q: string) => q.trim())
        : []
    };

    this.service.create(dto).subscribe({
      next: () => {
        this.snackBar.open('Physical Resource created successfully!', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.router.navigate(['/physical-resources']);
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Error creating Physical Resource.', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/physical-resources']);
  }

  ngOnInit(): void {
  this.storageService.getAll().subscribe({
    next: (res) => (this.storageAreas = res),
    error: (err) => console.error('Failed to load storage areas', err)
  });
}
}
