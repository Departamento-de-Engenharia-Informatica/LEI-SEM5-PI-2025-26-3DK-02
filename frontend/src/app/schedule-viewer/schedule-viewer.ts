import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { prologService } from '../prologService';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-schedule-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './schedule-viewer.html',
  styleUrls: ['./schedule-viewer.scss']
})
export class ScheduleViewerComponent {

  date: string = '';
  loading = signal(false);
  schedule = signal<any>(null);
  error = signal<string | null>(null);

  constructor(private prolog: prologService) {}

  async getSchedule() {
    if (!this.date) {
      alert("Select a date first!");
      return;
    }

    this.loading.set(true);
    this.schedule.set(null);
    this.error.set(null);

    const data = await this.prolog.getShortestDelay(this.date);

    if (data && data.error) {
      this.error.set(data.error);
    } else {
      this.schedule.set(data);
    }
    this.loading.set(false);
  }
}
