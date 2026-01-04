import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { FeedbackService } from '../../../shared/services/feedback.service';
import { MaterialModule } from '../../../shared/material.module';

@Component({
  selector: 'app-balanced-distribution',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  templateUrl: './balanced-distribution.component.html',
  styleUrls: ['./balanced-distribution.component.scss']
})
export class BalancedDistributionComponent implements OnInit {
  date = signal<string>(new Date().toISOString().slice(0, 10));
  loading = signal(false);
  result: any = null;

  private http = inject(HttpClient);
  private feedback = inject(FeedbackService);

  constructor() {}

  ngOnInit(): void {
    console.debug('[BalancedDistribution] ngOnInit - component initialized');
  }

  run() {
    const d = this.date();
    this.loading.set(true);

    // Direct call to Prolog service (dev). Prolog enables CORS in the script.
    // Use backend proxy so the frontend calls the API at the same origin
    const url = `/api/prolog/rebalance_docks?date=${encodeURIComponent(d)}`;

    this.http.get(url).subscribe({
      next: (res) => {
        this.result = res;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.feedback.showError(err as any, 'Erro ao executar rebalanceamento');
      }
    });
  }

  hasResult(): boolean {
    return !!this.result;
  }
}
