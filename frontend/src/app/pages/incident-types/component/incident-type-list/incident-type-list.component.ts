import { Component, OnInit, signal } from '@angular/core';
import { IncidentTypeService } from './../../service/incident-type.service';
import { IncidentTypeDTO } from '../../service/incident-type.service';
import { MatTreeModule } from '@angular/material/tree';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IncidentTypeEditDialog } from './incident-type-list.dialog';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';


@Component({
  selector: 'app-incident-type-list',
  templateUrl: './incident-type-list.component.html',
  styleUrls: ['./incident-type-list.component.scss'],
  standalone: true,
    imports: [
    CommonModule,
    FormsModule,
    MatTreeModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ]
})
export class IncidentTypeListComponent implements OnInit {

  loading = signal(false);
  filter = signal('');

  treeData = signal<any[]>([]);

  childrenAccessor = (node: any) => node.children ?? [];

  constructor(private incidentTypeService: IncidentTypeService,
              private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadHierarchy();
  }

  async loadHierarchy(): Promise<void> {
    this.loading.set(true);
    try {
      const hierarchy = await this.incidentTypeService.getHierarchy();
      this.treeData.set(hierarchy);
    } finally {
      this.loading.set(false);
    }
  }

  async deactivate(typeId: string): Promise<void> {
    await this.incidentTypeService.deactivateIncidentType(typeId);
    await this.loadHierarchy();
  }

  matchesFilter(type: IncidentTypeDTO): boolean {
    const f = this.filter().toLowerCase();
    return (
      !f ||
      type.name.toLowerCase().includes(f) ||
      type.code.toLowerCase().includes(f)
    );
  }

  async edit(type: IncidentTypeDTO): Promise<void> {
  const dialogRef = this.dialog.open(IncidentTypeEditDialog, {
    width: '400px',
    data: { ...type }
  });

  const result = await dialogRef.afterClosed().toPromise();
  if (!result) return;

  await this.incidentTypeService.updateIncidentType(type.id, result);
  await this.loadHierarchy();
}
}
