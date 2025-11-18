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
import { StorageAreaService, StorageAreaDTO } from '../../../storage-area/services/storage-area.service';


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
  storageAreas: StorageAreaDTO[] = [];
  form!: FormGroup;
  resourceId!: string;
  resourceTypes = ['Crane (Fixed)', 'Crane (Mobile)', 'Truck', 'Equipment'];

  constructor(
    private fb: FormBuilder,
    private service: PhysicalResourceService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
    private storageService: StorageAreaService,
    
  ) {}

  ngOnInit(): void {
  this.resourceId = this.route.snapshot.paramMap.get('id')!;

  this.form = this.fb.group({
    code: [{ value: '', disabled: true }],
    description: ['', Validators.required],
    type: ['', Validators.required],
    operationalCapacity: ['', [Validators.required, Validators.min(1)]],
    assignedAreaId: [''],  // will store CODE instead of ID
    setupTimeMinutes: [''],
    requiredQualifications: [''],
    status: ['', Validators.required],
  });

  // Load storage areas first
  this.storageService.getAll().subscribe({
    next: areas => {
      this.storageAreas = areas;
      this.loadResource(); // only load resource after areas are available
    },
    error: err => console.error(err)
  });
}


  loadResource(): void {
  this.service.getById(this.resourceId).subscribe({
    next: (res) => {
      const area = this.storageAreas.find(a => a.id === res.assignedAreaId);

      this.form.patchValue({
        ...res,
        assignedAreaId: area ? area.code : ''   // replace ID with CODE
      });
            this.form.patchValue({
        ...res,
        assignedAreaId: area ? area.code : ''
      });
    },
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

  const rq = this.form.value.requiredQualifications;

  // Convert to array safely
  const qualifications = Array.isArray(rq)
    ? rq
    : typeof rq === 'string' && rq.trim() !== ''
      ? rq.split(',').map(q => q.trim())
      : [];

  // Convert CODE back to ID
  const selectedArea = this.storageAreas.find(
    a => a.code === this.form.value.assignedAreaId
  );

  const updated = {
    id: this.resourceId,
    ...this.form.getRawValue(),
    requiredQualifications: qualifications,
    assignedAreaId: selectedArea ? selectedArea.id : null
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
