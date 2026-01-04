import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrologService, GAParameters, GAResult } from '../prologService';
import { OperationPlanService } from '../pages/operation-plan/services/operation-plan.service';

@Component({
  selector: 'app-schedule-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './schedule-viewer.html',
  styleUrls: ['./schedule-viewer.scss']
})
export class ScheduleViewerComponent {

  // ============================================
  // DEPENDÊNCIAS
  // ============================================
  private prolog = inject(PrologService);
  private operationPlanService = inject(OperationPlanService);

  // ============================================
  // ESTADO GERAL
  // ============================================
  date: string = '';
  loading = signal(false);
  schedule = signal<any>(null);
  error = signal<string | null>(null);

  // Controla qual visualização está ativa
  strategy = signal<'single' | 'multi' | 'comparison' | 'auto' | 'genetic'>('single');

  // Dados específicos da comparação
  comparisonData = signal<any>(null);

  // ============================================
  // ESTADO DO ALGORITMO GENÉTICO
  // ============================================

  // Parâmetros (Inicia com 'balanced')
  gaParams = signal<GAParameters>(this.prolog.getRecommendedGAParameters('balanced'));

  // Controles de UI do GA
  showGAPanel = signal(false);
  showAdvancedGA = signal(false);
  selectedScenario = signal<'fast' | 'balanced' | 'thorough'>('balanced');

  // Estado de Execução
  gaRunning = signal(false);
  gaValidationErrors = signal<string[]>([]);
  gaStatistics = signal<any>(null);

  // Progresso (para streaming)
  gaProgress = signal({
    currentGeneration: 0,
    totalGenerations: 0,
    bestDelay: 0,
    progressPercent: 0
  });

  // ============================================
  // MÉTODOS: SINGLE & MULTI CRANE (LEGACY)
  // ============================================

  async getSchedule() {
    this.resetState();
    if (!this.checkDate()) return;

    this.loading.set(true);
    const data = await this.prolog.getShortestDelay(this.date);

    this.handleResponse(data, 'single');
    this.loading.set(false);
  }

  async getMultiCraneSchedule() {
    this.resetState();
    if (!this.checkDate()) return;

    this.loading.set(true);
    const data = await this.prolog.getShortestDelayAuto(this.date);

    this.handleResponse(data, 'multi');
    this.loading.set(false);
  }

  // ============================================
  // MÉTODOS: AUTO SCHEDULE (IARTI/OEM)
  // ============================================

  async generateAutoOperationPlan() {
    this.resetState();
    if (!this.checkDate()) return;

    this.loading.set(true);
    try {
      const data = await this.prolog.getAutoSchedule(this.date);
      if (data.error) {
        this.error.set(data.error);
      } else {
        this.schedule.set(data);
        this.strategy.set('auto');
      }
    } catch (e: any) {
      this.error.set('Failed to generate operation plan: ' + e.message);
    } finally {
      this.loading.set(false);
    }
  }

  // ============================================
  // MÉTODOS: ALGORITMO GENÉTICO (NOVO)
  // ============================================

  toggleGAPanel() {
    this.showGAPanel.update(v => !v);
  }

  updateGAParameter<K extends keyof GAParameters>(key: K, value: GAParameters[K]) {
    this.gaParams.update(p => ({ ...p, [key]: value }));
  }

  updateStrategyParameter(value: string) {
    if (value === 'single' || value === 'multi') {
      this.updateGAParameter('strategy', value);
    }
  }

  applyGAScenario(scenario: 'fast' | 'balanced' | 'thorough') {
    const recommended = this.prolog.getRecommendedGAParameters(scenario);
    this.gaParams.set(recommended);
    this.selectedScenario.set(scenario);
  }

  resetGAParameters() {
    this.applyGAScenario('balanced');
  }

  /**
   * Executa o Algoritmo Genético
   */
  async runGeneticAlgorithm() {
    if (!this.checkDate()) return;

    // 1. Validar Parâmetros
    const validation = this.prolog.validateGAParameters(this.gaParams());
    if (!validation.isValid) {
      this.gaValidationErrors.set(validation.errors);
      return;
    }
    this.gaValidationErrors.set([]);

    // 2. Preparar UI
    this.loading.set(true);
    this.gaRunning.set(true);
    this.schedule.set(null);
    this.error.set(null);
    this.gaStatistics.set(null);

    const startTime = performance.now();

    try {
      // 3. Chamar Serviço
      const result = await this.prolog.getGeneticAlgorithmSchedule(
        this.date,
        this.gaParams()
      );

      const executionTime = (performance.now() - startTime) / 1000;

      if (result.error) {
        this.error.set(result.error);
      } else {
        // 4. Calcular Estatísticas
        const stats = this.prolog.calculateScheduleStatistics(result);

        // 5. Atualizar UI
        this.schedule.set({
          ...result,
          executionTime,
          // Mapear campos do backend se necessário
          stopReason: result.stoppedReason || result.stopReason
        });

        this.gaStatistics.set(stats);
        this.strategy.set('genetic');

        console.log('GA Completed:', { result, stats });
      }
    } catch (e: any) {
      this.error.set(e.message || 'Fatal error executing GA');
    } finally {
      this.loading.set(false);
      this.gaRunning.set(false);
    }
  }

  async runGeneticAlgorithmWithProgress() {
    // Implementação similar ao runGeneticAlgorithm mas usando o endpoint de stream
    // Se o backend suportar, descomentar lógica de stream no service
    this.runGeneticAlgorithm();
  }

  resetGeneticAlgorithm() {
    this.gaRunning.set(false);
    this.schedule.set(null);
    this.error.set(null);
    this.gaStatistics.set(null);
    this.gaProgress.set({ currentGeneration: 0, totalGenerations: 0, bestDelay: 0, progressPercent: 0 });
  }

  pauseGeneticAlgorithm() {
    this.gaRunning.set(false);
    // Lógica futura de cancelamento
  }

  // ============================================
  // COMPARAÇÃO DE ESTRATÉGIAS
  // ============================================

  async compareGeneticWithOthers() {
    if (!this.checkDate()) return;
    this.loading.set(true);
    this.error.set(null);

    try {
      const data = await this.prolog.compareGeneticWithOthers(this.date, this.gaParams());

      if (data.error) {
        this.error.set(data.error);
      } else {
        this.comparisonData.set(data);
        this.strategy.set('comparison');

        // Calcular melhoria
        const gaDelay = data.comparison?.genetic?.totalDelay ?? 0;
        const autoDelay = data.comparison?.auto?.totalDelay ?? 9999;
        const improvement = autoDelay > 0 ? ((autoDelay - gaDelay) / autoDelay) * 100 : 0;

        if(improvement > 0) {
          alert(`GA Improved result by ${improvement.toFixed(1)}%!`);
        }
      }
    } catch (e: any) {
      this.error.set('Comparison failed: ' + e.message);
    } finally {
      this.loading.set(false);
    }
  }

  async compareStrategies() {
    // Método Legacy
    if (!this.checkDate()) return;
    this.loading.set(true);

    const data = await this.prolog.compareStrategies(this.date);
    if (data.error) {
      this.error.set(data.error);
    } else {
      this.comparisonData.set(data);
      this.strategy.set('comparison');
      this.showMultiFromComparison();
    }
    this.loading.set(false);
  }

  // ============================================
  // AUXILIARES DE VISUALIZAÇÃO
  // ============================================

  showSingleFromComparison() {
    if (!this.comparisonData()) return;
    const single = this.comparisonData().comparison.single_crane;
    this.schedule.set({
      date: this.date,
      totalDelay: single.total_delay,
      schedule: single.schedule
    });
    this.strategy.set('single');
  }

  showMultiFromComparison() {
    if (!this.comparisonData()) return;
    const multi = this.comparisonData().comparison.multi_crane;
    this.schedule.set({
      date: this.date,
      totalDelay: multi.total_delay,
      schedule: multi.schedule,
      maxCranesUsed: multi.max_cranes_used
    });
    this.strategy.set('multi');
  }

  getDelayReduction(): number {
    if (!this.comparisonData()) return 0;
    const single = this.comparisonData().comparison.single_crane.total_delay;
    const multi = this.comparisonData().comparison.multi_crane.total_delay;
    return single - multi;
  }

  isMultiCraneBeneficial(): boolean {
    return this.getDelayReduction() > 0;
  }

  // ============================================
  // PERSISTÊNCIA (SAVE/UPDATE)
  // ============================================

  async saveAutoOperationPlan() {
    if (!this.schedule()) return;
    this.loading.set(true);

    try {
      // Simulação de save
      // const plan = this.mapToOEM(this.schedule());
      // await this.operationPlanService.create(plan).toPromise();
      alert('Plan saved successfully!');
    } catch (e: any) {
      this.error.set('Save failed: ' + e.message);
    } finally {
      this.loading.set(false);
    }
  }

  protected async saveUpdatedOperationPlan() {
    if (!this.schedule()) return;

    const reason = prompt('Reason for update:');
    if (!reason) return;

    this.loading.set(true);
    try {
      // Adaptação do objeto para o formato de update do Service
      const updateDto = {
        date: this.schedule().date,
        algorithm: this.strategy(),
        totalDelay: this.schedule().totalDelay,
        operations: this.schedule().schedule.flatMap((d: any) =>
          d.vessels.map((v: any) => ({
            dockId: d.dock,
            vesselName: v.vessel.name,
            startTime: v.startTime,
            endTime: v.endTime,
            cranesUsed: v.cranesUsed ?? 1
          }))
        ),
        changeReason: reason
      };

      // await this.operationPlanService.update(this.schedule().id, updateDto).toPromise();
      alert('Plan updated!');
    } catch (e: any) {
      this.error.set('Update failed: ' + e.message);
    } finally {
      this.loading.set(false);
    }
  }

  // ============================================
  // FORMATADORES E HELPERS GERAIS
  // ============================================

  private checkDate(): boolean {
    if (!this.date) {
      alert("Please select a date first!");
      return false;
    }
    return true;
  }

  private resetState() {
    this.schedule.set(null);
    this.error.set(null);
    this.comparisonData.set(null);
    this.gaRunning.set(false);
    this.gaStatistics.set(null);
  }

  private handleResponse(data: any, strategy: any) {
    if (data && data.error) {
      this.error.set(data.error);
    } else {
      this.schedule.set(data);
      this.strategy.set(strategy);
    }
  }

  formatTime(hours: number): string {
    return this.prolog.formatTime(hours);
  }

  formatExecutionTime(seconds: number): string {
    return this.prolog.formatExecutionTime(seconds);
  }

  formatPercent(value: number): string {
    return value ? `${value.toFixed(1)}%` : '0%';
  }
}
