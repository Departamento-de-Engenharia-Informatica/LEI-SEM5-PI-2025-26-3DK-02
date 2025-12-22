import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ResourceSummaryService, ResourceSummary } from './resource-summary.service';

@Component({
  selector: 'app-resource-summary',
  standalone: true,
  imports: [FormsModule, HttpClientModule],
  templateUrl: './resource-summary.component.html'
})
export class ResourceSummaryComponent {

  resourceType: 'DOCK' | 'CRANE' = 'DOCK';
  resourceId: string = '';
  startDate: string = '';
  endDate: string = '';

  summary?: ResourceSummary;

  constructor(private service: ResourceSummaryService) {}

  fetchSummary() {
    this.service.getSummary(
      this.resourceType,
      this.resourceId,
      this.startDate,
      this.endDate
    ).subscribe(res => this.summary = res);
  }
}
