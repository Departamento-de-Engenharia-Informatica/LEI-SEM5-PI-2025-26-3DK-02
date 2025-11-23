import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrologService } from '../prologService'; // Nome corrigido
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

  // Novos signals para controlar a estratégia
  strategy = signal<'single' | 'multi' | 'comparison'>('single');
  comparisonData = signal<any>(null);

  // CORREÇÃO: Usar inject() em vez de constructor injection
  private prolog = inject(PrologService);

  // SINGLE-CRANE (método original)
  async getSchedule() {
    if (!this.date) {
      alert("Select a date first!");
      return;
    }

    this.loading.set(true);
    this.schedule.set(null);
    this.error.set(null);
    this.comparisonData.set(null);

    const data = await this.prolog.getShortestDelay(this.date);

    // DEBUG TEMPORÁRIO
    console.log('SINGLE-CRANE DATA RECEIVED:', data);
    console.log('Schedule array:', data?.schedule);
    console.log('First dock:', data?.schedule?.[0]);
    console.log('Vessels in first dock:', data?.schedule?.[0]?.vessels);

    if (data && data.error) {
      this.error.set(data.error);
    } else {
      this.schedule.set(data);
      this.strategy.set('single');
    }
    this.loading.set(false);
  }

  // MULTI-CRANE AUTOMÁTICO (novo método)
  async getMultiCraneSchedule() {
    if (!this.date) {
      alert("Select a date first!");
      return;
    }

    this.loading.set(true);
    this.schedule.set(null);
    this.error.set(null);
    this.comparisonData.set(null);

    const data = await this.prolog.getShortestDelayAuto(this.date);

    // DEBUG MULTI-CRANE
    console.log('MULTI-CRANE DATA RECEIVED:', data);
    console.log('Multi schedule array:', data?.schedule);
    console.log('Strategy:', data?.strategy);

    if (data && data.error) {
      this.error.set(data.error);
    } else {
      this.schedule.set(data);
      this.strategy.set('multi');
    }
    this.loading.set(false);
  }

  // COMPARAÇÃO (CORREÇÃO DEFINITIVA - mostrar multi-crane por padrão)
  async compareStrategies() {
    if (!this.date) {
      alert("Select a date first!");
      return;
    }

    this.loading.set(true);
    this.schedule.set(null);
    this.error.set(null);

    const data = await this.prolog.compareStrategies(this.date);

    // DEBUG COMPARAÇÃO
    console.log('COMPARISON DATA RECEIVED:', data);
    console.log('Single delay:', data?.comparison?.single_crane?.total_delay);
    console.log('Multi delay:', data?.comparison?.multi_crane?.total_delay);

    if (data && data.error) {
      this.error.set(data.error);
    } else {
      this.comparisonData.set(data);
      this.strategy.set('comparison');

      // CORREÇÃO: Mostrar MULTI-CRANE por padrão (mais interessante)
      this.showMultiFromComparison();
    }
    this.loading.set(false);
  }

  // Mostrar single-crane a partir dos dados de comparação
  showSingleFromComparison() {
    if (this.comparisonData()) {
      const single = this.comparisonData().comparison.single_crane;
      this.schedule.set({
        date: this.date,
        totalDelay: single.total_delay,
        schedule: single.schedule
      });
      this.strategy.set('single');
    }
  }


  // Mostrar multi-crane a partir dos dados de comparação
  showMultiFromComparison() {
    if (this.comparisonData()) {
      const multi = this.comparisonData().comparison.multi_crane;
      console.log('Showing multi-crane schedule:', multi); // DEBUG

      this.schedule.set({
        date: this.date,
        totalDelay: multi.total_delay,
        schedule: multi.schedule,
        maxCranesUsed: multi.max_cranes_used
      });
      this.strategy.set('multi'); // ← GARANTIR que muda para 'multi'
    }
  }

  // Calcular redução de delay para a comparação
  getDelayReduction(): number {
    if (this.comparisonData()) {
      const single = this.comparisonData().comparison.single_crane.total_delay;
      const multi = this.comparisonData().comparison.multi_crane.total_delay;
      return single - multi;
    }
    return 0;
  }

  // Verificar se multi-crane é benéfico
  isMultiCraneBeneficial(): boolean {
    return this.getDelayReduction() > 0;
  }

  // Formatar horas para display
  formatTime(hours: number): string {
    if (!hours && hours !== 0) return '--:--';
    const h = Math.floor(hours);
    const m = Math.floor((hours - h) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  // CORREÇÃO: Método para formatar horas decimais
  formatDecimalTime(hours: number): string {
    if (!hours && hours !== 0) return '--:--';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  async getHeuristic(type: string = 'spt_dynamic') {
  if (!this.date) {
    alert("Select a date first!");
    return;
  }

  this.loading.set(true);
  this.error.set(null);
  this.schedule.set(null);

  const data = await this.prolog.getHeuristic(type, this.date);

  console.log("HEURISTIC RESULT:", data);

  if (data.error) {
    this.error.set(data.error);
  } else {
    this.schedule.set(data);
    this.strategy.set('multi');
  }

  this.loading.set(false);
}

}
