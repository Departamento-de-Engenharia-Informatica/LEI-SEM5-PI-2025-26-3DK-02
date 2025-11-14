import { Component, OnInit, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VesselService, VesselDto } from '../../services/vessel.service';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { VesselTypeService, VesselTypeDTO } from '../../../vessel-types/services/vessel-types.service';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'app-vessel-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    FormsModule
  ],
  templateUrl: './vessel-list.component.html',
  styleUrls: ['./vessel-list.component.scss']
})
export class VesselListComponent implements OnInit {
  vessels: VesselDto[] = [];
  filteredVessels: VesselDto[] = [];
  vesselTypes: VesselTypeDTO[] = [];

  displayedColumns = ['imo', 'name', 'vesselType', 'operatorName', 'actions'];
  filterType = 'all';
  searchQuery = '';

  constructor(
    private vesselService: VesselService,
    private vesselTypeService: VesselTypeService,
    private zone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    combineLatest([
      this.vesselTypeService.getAll(),
      this.vesselService.getAll()
    ]).subscribe({
      next: ([types, vessels]) => {
        this.vesselTypes = types;

        const mapped = vessels.map(v => ({
          ...v,
          vesselTypeName: types.find(t => t.id === v.vesselTypeId)?.name || 'Unknown'
        }));

        // FIX: prevent ExpressionChangedAfterItHasBeenCheckedError
        this.zone.run(() => {
          this.vessels = mapped;
          this.applyFilter();
          this.cdr.detectChanges();
        });
      }
    });
  }

  applyFilter(): void {
    const q = this.searchQuery.toLowerCase().trim();

    if (!q) {
      this.filteredVessels = [...this.vessels];
      return;
    }

    this.filteredVessels = this.vessels.filter(v => {
      if (this.filterType === 'imo') return v.imo?.toLowerCase().includes(q);
      if (this.filterType === 'name') return v.name?.toLowerCase().includes(q);
      if (this.filterType === 'operatorName') return v.operatorName?.toLowerCase().includes(q);

      return (
        v.imo?.toLowerCase().includes(q) ||
        v.name?.toLowerCase().includes(q) ||
        v.operatorName?.toLowerCase().includes(q)
      );
    });
  }
}
