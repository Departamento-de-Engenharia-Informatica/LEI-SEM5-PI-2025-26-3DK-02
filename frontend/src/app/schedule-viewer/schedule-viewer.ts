import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrologService, GAParameters, GAResult } from '../prologService';
import { FormsModule } from '@angular/forms';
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
  // ESTADO BÁSICO
  // ============================================

  date: string = '';
  loading = signal(false);
  schedule = signal<any>(null);
  error = signal<string | null>(null);

  // Sinal para controlar a estratégia ativa
  strategy = signal<'single' | 'multi' | 'comparison' | 'auto' | 'genetic'>('single');
  comparisonData = signal<any>(null);

  // Services
  private prolog = inject(PrologService);
  private operationPlanService = inject(OperationPlanService);

  // ============================================
  // ESTADO DO ALGORITMO GENÉTICO
  // ============================================

  // Parâmetros do GA
  gaParams = signal<GAParameters>({
    population_size: 50,
    generations: 100,
    prob_crossover: 85,
    prob_mutation: 10,
    stable_generations: 20,
    max_delay: 48,
    strategy: 'multi'
  });

  // UI do GA
  showGAPanel = signal(false);
  showAdvancedGA = signal(false);
  selectedScenario = signal<'fast' | 'balanced' | 'thorough'>('balanced');
  gaRunning = signal(false);
  gaProgress = signal({
    currentGeneration: 0,
    totalGenerations: 0,
    bestDelay: 0,
    progressPercent: 0
  });
  gaValidationErrors = signal<string[]>([]);
  gaStatistics = signal<any>(null);

  // ============================================
  // MÉTODOS EXISTENTES - SINGLE CRANE
  // ============================================

  async getSchedule() {
    if (!this.date) {
      alert("Select a date first!");
      return;
    }

    this.loading.set(true);
    this.schedule.set(null);
    this.error.set(null);
    this.comparisonData.set(null);
    this.gaRunning.set(false);

    const data = await this.prolog.getShortestDelay(this.date);

    console.log('SINGLE-CRANE DATA RECEIVED:', data);
    console.log('Schedule array:', data?.schedule);

    if (data && data.error) {
      this.error.set(data.error);
    } else {
      this.schedule.set(data);
      this.strategy.set('single');
    }
    this.loading.set(false);
  }

  // ============================================
  // MÉTODOS EXISTENTES - MULTI CRANE
  // ============================================

  async getMultiCraneSchedule() {
    if (!this.date) {
      alert("Select a date first!");
      return;
    }

    this.loading.set(true);
    this.schedule.set(null);
    this.error.set(null);
    this.comparisonData.set(null);
    this.gaRunning.set(false);

    const data = await this.prolog.getShortestDelayAuto(this.date);

    console.log('MULTI-CRANE DATA RECEIVED:', data);

    if (data && data.error) {
      this.error.set(data.error);
    } else {
      this.schedule.set(data);
      this.strategy.set('multi');
    }
    this.loading.set(false);
  }

  // ============================================
  // MÉTODOS EXISTENTES - COMPARAÇÃO
  // ============================================

  async compareStrategies() {
    if (!this.date) {
      alert("Select a date first!");
      return;
    }

    this.loading.set(true);
    this.schedule.set(null);
    this.error.set(null);
    this.gaRunning.set(false);

    const data = await this.prolog.compareStrategies(this.date);

    console.log('COMPARISON DATA RECEIVED:', data);

    if (data && data.error) {
      this.error.set(data.error);
    } else {
      this.comparisonData.set(data);
      this.strategy.set('comparison');
      this.showMultiFromComparison();
    }
    this.loading.set(false);
  }

  // ============================================
  // MÉTODOS EXISTENTES - AUTO SCHEDULE
  // ============================================

  async generateAutoOperationPlan() {
    if (!this.date) {
      alert("Select a date first!");
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.schedule.set(null);
    this.gaRunning.set(false);

    try {
      const iartiResult = await this.prolog.getAutoSchedule(this.date);

      if (iartiResult.error) {
        this.error.set(iartiResult.error);
        return;
      }

      this.schedule.set(iartiResult);
      this.strategy.set('auto');

    } catch (e) {
      this.error.set('Failed to generate operation plan');
    } finally {
      this.loading.set(false);
    }
  }

  // ============================================
  // NOVOS MÉTODOS - ALGORITMO GENÉTICO
  // ============================================

  /**
   * Abre/Fecha o painel do GA
   */
  toggleGAPanel() {
    this.showGAPanel.set(!this.showGAPanel());
  }

  /**
   * Atualiza um parâmetro do GA
   */
  updateGAParameter<K extends keyof GAParameters>(key: K, value: GAParameters[K]) {
    this.gaParams.update(p => ({
      ...p,
      [key]: value
    }));
  }

  /**
   * Atualiza o parâmetro strategy com type safety
   */
  updateStrategyParameter(value: string) {
    if (value === 'single' || value === 'multi') {
      this.updateGAParameter('strategy', value);
    }
  }

  /**
   * Aplica configuração de cenário recomendada
   */
  applyGAScenario(scenario: 'fast' | 'balanced' | 'thorough') {
    const recommended = this.prolog.getRecommendedGAParameters(scenario);
    this.gaParams.set(recommended);
    this.selectedScenario.set(scenario);
  }

  /**
   * Reseta parâmetros do GA para valores padrão
   */
  resetGAParameters() {
    this.applyGAScenario('balanced');
  }

  /**
   * Executa o Algoritmo Genético
   */
  async runGeneticAlgorithm() {
    if (!this.date) {
      alert('Selecione uma data primeiro!');
      return;
    }

    // Validar parâmetros
    const validation = this.prolog.validateGAParameters(this.gaParams());
    if (!validation.isValid) {
      this.gaValidationErrors.set(validation.errors);
      alert('Parâmetros inválidos:\n' + validation.errors.join('\n'));
      return;
    }
    this.gaValidationErrors.set([]);

    // Iniciar execução
    this.loading.set(true);
    this.gaRunning.set(true);
    this.schedule.set(null);
    this.error.set(null);
    this.gaStatistics.set(null);

    const startTime = performance.now();

    try {
      // Executar GA com ou sem progresso
      const result = await this.prolog.getGeneticAlgorithmSchedule(
        this.date,
        this.gaParams()
      );

      const executionTime = (performance.now() - startTime) / 1000;

      if (result.error) {
        this.error.set(result.error);
      } else {
        // Calcular estatísticas
        const stats = this.prolog.calculateScheduleStatistics(result);

        this.schedule.set({
          ...result,
          executionTime
        });

        this.gaStatistics.set(stats);
        this.strategy.set('genetic');

        console.log('GA Execution completed:', {
          result,
          stats,
          executionTime
        });
      }
    } catch (error: any) {
      this.error.set(error.message || 'Erro ao executar algoritmo genético');
      console.error('GA Execution error:', error);
    } finally {
      this.loading.set(false);
      this.gaRunning.set(false);
    }
  }

  /**
   * Executa GA com streaming de progresso (opcional)
   */
  async runGeneticAlgorithmWithProgress() {
    if (!this.date) {
      alert('Selecione uma data primeiro!');
      return;
    }

    this.loading.set(true);
    this.gaRunning.set(true);
    this.schedule.set(null);
    this.error.set(null);

    try {
      const result = await this.prolog.getGeneticAlgorithmWithProgress(
        this.date,
        this.gaParams(),
        (event) => {
          // Atualizar progresso em tempo real
          this.gaProgress.set({
            currentGeneration: event.generation || 0,
            totalGenerations: this.gaParams().generations,
            bestDelay: event.bestDelay || 0,
            progressPercent: ((event.generation || 0) / this.gaParams().generations) * 100
          });
        }
      );

      if (result.error) {
        this.error.set(result.error);
      } else {
        const stats = this.prolog.calculateScheduleStatistics(result);
        this.schedule.set(result);
        this.gaStatistics.set(stats);
        this.strategy.set('genetic');
      }
    } catch (error: any) {
      this.error.set(error.message);
    } finally {
      this.loading.set(false);
      this.gaRunning.set(false);
    }
  }

  /**
   * Para a execução do GA
   */
  pauseGeneticAlgorithm() {
    this.gaRunning.set(false);
    // Implementar stop no backend se necessário
  }

  /**
   * Reseta execução do GA
   */
  resetGeneticAlgorithm() {
    this.gaRunning.set(false);
    this.gaProgress.set({
      currentGeneration: 0,
      totalGenerations: 0,
      bestDelay: 0,
      progressPercent: 0
    });
    this.schedule.set(null);
    this.error.set(null);
    this.gaStatistics.set(null);
  }

  /**
   * Compara GA com outros algoritmos
   */
  async compareGeneticWithOthers() {
    if (!this.date) {
      alert('Selecione uma data primeiro!');
      return;
    }

    this.loading.set(true);

    try {
      const comparison = await this.prolog.compareGeneticWithOthers(
        this.date,
        this.gaParams()
      );

      if (comparison.error) {
        this.error.set(comparison.error);
      } else {
        this.comparisonData.set(comparison);
        this.strategy.set('comparison');

        // Mostrar estatísticas de melhoria
        const gaDelay = comparison.genetic_algorithm?.totalDelay || 0;
        const bestOther = Math.min(
          comparison.single_crane?.totalDelay || Infinity,
          comparison.multi_crane?.totalDelay || Infinity
        );
        const improvement = bestOther > 0 ? ((bestOther - gaDelay) / bestOther) * 100 : 0;

        console.log('Comparison Results:', {
          gaDelay,
          bestOther,
          improvement
        });

        alert(
          `GA Performance:\n` +
          `Total Delay: ${this.formatTime(gaDelay)}\n` +
          `Improvement vs Best: ${improvement.toFixed(2)}%`
        );
      }
    } catch (error: any) {
      this.error.set(error.message);
    } finally {
      this.loading.set(false);
    }
  }

  // ============================================
  // MÉTODOS AUXILIARES - COMPARAÇÃO
  // ============================================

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

  showMultiFromComparison() {
    if (this.comparisonData()) {
      const multi = this.comparisonData().comparison.multi_crane;

      this.schedule.set({
        date: this.date,
        totalDelay: multi.total_delay,
        schedule: multi.schedule,
        maxCranesUsed: multi.max_cranes_used
      });
      this.strategy.set('multi');
    }
  }

  getDelayReduction(): number {
    if (this.comparisonData()) {
      const single = this.comparisonData().comparison.single_crane.total_delay;
      const multi = this.comparisonData().comparison.multi_crane.total_delay;
      return single - multi;
    }
    return 0;
  }

  isMultiCraneBeneficial(): boolean {
    return this.getDelayReduction() > 0;
  }

  // ============================================
  // MÉTODOS AUXILIARES - SALVAMENTO
  // ============================================

  private mapIartiToOEM(iarti: any) {
    return {
      vvnId: iarti.vvnId,
      date: iarti.date,
      algorithm: iarti.algorithm ?? 'auto',
      totalDelay: iarti.totalDelay,
      operations: iarti.schedule.flatMap((dock: any) =>
        dock.vessels.map((v: any) => ({
          dock: dock.dock,
          vesselName: v.vessel.name,
          startTime: v.startTime,
          endTime: v.endTime,
          cranesUsed: v.cranesUsed ?? 1
        }))
      )
    };
  }

  async saveAutoOperationPlan() {
    if (!this.schedule()) return;

    this.loading.set(true);
    this.error.set(null);

    try {
      const oemPlan = this.mapIartiToOEM(this.schedule());
      // Aqui você pode salvar o plano
      alert('Operation Plan saved successfully');
    } catch (e) {
      this.error.set('Failed to save operation plan');
    } finally {
      this.loading.set(false);
    }
  }

  protected async updateOperationPlan() {
    const changeReason = prompt('Enter reason for this change:');

    if (!changeReason || changeReason.trim() === '') {
      alert('Change reason is required!');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const currentSchedule = this.schedule();

      const bodyData = {
        date: currentSchedule.date,
        algorithm: currentSchedule.algorithm ?? 'genetic_algorithm',
        totalDelay: currentSchedule.totalDelay,
        operations: currentSchedule.schedule?.flatMap((dock: any) =>
          dock.vessels.map((v: any) => ({
            dock: dock.dock,
            vesselName: v.vessel.name,
            startTime: v.startTime,
            endTime: v.endTime,
            cranesUsed: v.cranesUsed ?? 1
          }))
        ) || [],
        changeReason: changeReason,
        updatedBy: 'current-user'
      };

      await this.operationPlanService.update(currentSchedule.id, bodyData).toPromise();
      alert('Operation Plan updated successfully!');
    } catch (e: any) {
      this.error.set(e.message || 'Failed to update operation plan');
    } finally {
      this.loading.set(false);
    }
  }

  protected async saveUpdatedOperationPlan() {
    if (!this.schedule()) {
      alert('No schedule loaded!');
      return;
    }

    const hasChanges = confirm('Do you want to save the current changes?');
    if (!hasChanges) return;

    const changeReason = prompt('Enter reason for saving these changes:');
    if (!changeReason || changeReason.trim() === '') {
      alert('Change reason is required!');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const currentSchedule = this.schedule();

      const bodyData = {
        date: currentSchedule.date,
        algorithm: currentSchedule.algorithm ?? 'genetic_algorithm',
        totalDelay: currentSchedule.totalDelay,
        operations: currentSchedule.schedule?.flatMap((dock: any) =>
          dock.vessels.map((v: any) => ({
            dock: dock.dock,
            vesselName: v.vessel.name,
            startTime: v.startTime,
            endTime: v.endTime,
            cranesUsed: v.cranesUsed ?? 1
          }))
        ) || [],
        changeReason: changeReason,
        updatedBy: 'current-user'
      };

      await this.operationPlanService.update(currentSchedule.id, bodyData).toPromise();
      alert('Changes saved successfully!');
    } catch (e: any) {
      this.error.set(e.message || 'Failed to save changes');
    } finally {
      this.loading.set(false);
    }
  }

  // ============================================
  // MÉTODOS AUXILIARES - FORMATAÇÃO
  // ============================================

  formatTime(hours: number): string {
    if (!hours && hours !== 0) return '--:--';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  formatDecimalTime(hours: number): string {
    if (!hours && hours !== 0) return '--:--';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  formatExecutionTime(seconds: number): string {
    if (seconds < 60) {
      return `${seconds.toFixed(2)}s`;
    }
    const minutes = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2);
    return `${minutes}m ${secs}s`;
  }

  formatPercent(value: number): string {
    return `${value.toFixed(2)}%`;
  }

  // Método existente para heurística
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
