import { Injectable } from '@angular/core';
import { environment } from '../environments/environment.prod';

/**
 * Interfaces para os parâmetros do GA
 */
export interface GAParameters {
  population_size: number;
  generations: number;
  prob_crossover: number;
  prob_mutation: number;
  stable_generations: number;
  max_delay: number;
  strategy: 'single' | 'multi';
}

export interface GAResult {
  date: string;
  algorithm: 'genetic_algorithm';
  strategy: 'single' | 'multi';
  totalDelay: number;
  parameters: GAParameters;
  schedule: any[];
  executionTime?: number;
  finalGeneration?: number;
  stoppedReason?: string;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PrologService {
  private baseUrl = environment.prologApiUrl;

  constructor() { }

  // ============================================
  // MÉTODOS EXISTENTES
  // ============================================

  /**
   * Single-Crane Schedule (método original)
   */
  async getShortestDelay(date: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/shortest_delay?date=${date}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching single-crane schedule:', error);
      return { error: 'Failed to fetch schedule' };
    }
  }

  /**
   * Multi-Crane Schedule Automático
   */
  async getShortestDelayAuto(date: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/shortest_delay_auto?date=${date}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching multi-crane schedule:', error);
      return { error: 'Failed to fetch multi-crane schedule' };
    }
  }

  /**
   * Comparar Single vs Multi-Crane
   */
  async compareStrategies(date: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/compare_strategies?date=${date}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching comparison:', error);
      return { error: 'Failed to fetch comparison' };
    }
  }

  /**
   * Heurística específica
   */
  async getHeuristic(type: string, date: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/heuristic?date=${date}&type=${type}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching heuristic:', error);
      return { error: 'Failed to fetch heuristic' };
    }
  }

  /**
   * Auto Schedule
   */
  async getAutoSchedule(date: string): Promise<any> {
    try {
      const response = await fetch(
        `${this.baseUrl}/planning/operation-plans/auto?date=${date}`
      );
      return await response.json();
    } catch (error) {
      console.error('Error fetching auto schedule:', error);
      return { error: 'Failed to fetch auto schedule' };
    }
  }

  // ============================================
  // NOVOS MÉTODOS - ALGORITMO GENÉTICO
  // ============================================

  /**
   * Executa o Algoritmo Genético com parâmetros específicos
   * @param date Data do schedule
   * @param params Parâmetros do GA
   */
  async getGeneticAlgorithmSchedule(
    date: string,
    params: GAParameters
  ): Promise<GAResult> {
    try {
      const queryParams = new URLSearchParams({
        date,
        population_size: params.population_size.toString(),
        generations: params.generations.toString(),
        prob_crossover: params.prob_crossover.toString(),
        prob_mutation: params.prob_mutation.toString(),
        stable_generations: params.stable_generations.toString(),
        max_delay: params.max_delay.toString(),
        strategy: params.strategy
      });

      const response = await fetch(
        `${this.baseUrl}/genetic_algorithm?${queryParams}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return {
        ...data,
        algorithm: 'genetic_algorithm',
        parameters: params
      } as GAResult;
    } catch (error) {
      console.error('Error executing genetic algorithm:', error);
      return {
        error: 'Failed to execute genetic algorithm',
        date,
        algorithm: 'genetic_algorithm',
        strategy: params.strategy,
        totalDelay: 0,
        parameters: params,
        schedule: []
      };
    }
  }

  /**
   * Executa GA com streaming de progresso (se o backend suportar)
   * Útil para monitorar progresso em tempo real
   */
  async getGeneticAlgorithmWithProgress(
    date: string,
    params: GAParameters,
    onProgress?: (event: any) => void
  ): Promise<GAResult> {
    try {
      const response = await fetch(
        `${this.baseUrl}/genetic_algorithm_stream?date=${date}&strategy=${params.strategy}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(params)
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Se o backend envia um stream de eventos
      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let result: GAResult = {
          date,
          algorithm: 'genetic_algorithm',
          strategy: params.strategy,
          totalDelay: 0,
          parameters: params,
          schedule: []
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.trim()) {
              try {
                const event = JSON.parse(line);
                if (onProgress) {
                  onProgress(event);
                }
                // Se o evento contiver resultado final
                if (event.final) {
                  result = { ...result, ...event.data };
                }
              } catch (e) {
                console.error('Error parsing stream event:', e);
              }
            }
          }
        }

        return result;
      }

      return await response.json();
    } catch (error) {
      console.error('Error executing genetic algorithm with progress:', error);
      return {
        error: 'Failed to execute genetic algorithm',
        date,
        algorithm: 'genetic_algorithm',
        strategy: params.strategy,
        totalDelay: 0,
        parameters: params,
        schedule: []
      };
    }
  }

  /**
   * Compara Algoritmo Genético com outros métodos
   */
  async compareGeneticWithOthers(
    date: string,
    gaParams: GAParameters
  ): Promise<any> {
    try {
      const queryParams = new URLSearchParams({
        date,
        ga_population: gaParams.population_size.toString(),
        ga_generations: gaParams.generations.toString(),
        ga_crossover: gaParams.prob_crossover.toString(),
        ga_mutation: gaParams.prob_mutation.toString()
      });

      const response = await fetch(
        `${this.baseUrl}/compare_all_algorithms?${queryParams}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error comparing algorithms:', error);
      return { error: 'Failed to compare algorithms' };
    }
  }

  /**
   * Obtém parâmetros recomendados para o GA baseado em um cenário
   */
  getRecommendedGAParameters(scenario: 'fast' | 'balanced' | 'thorough'): GAParameters {
    const base: GAParameters = {
      population_size: 50,
      generations: 100,
      prob_crossover: 85,
      prob_mutation: 10,
      stable_generations: 20,
      max_delay: 48,
      strategy: 'multi'
    };

    switch (scenario) {
      case 'fast':
        return {
          ...base,
          population_size: 20,
          generations: 30,
          stable_generations: 10
        };
      case 'thorough':
        return {
          ...base,
          population_size: 100,
          generations: 300,
          stable_generations: 50
        };
      case 'balanced':
      default:
        return base;
    }
  }

  /**
   * Valida parâmetros do GA
   */
  validateGAParameters(params: GAParameters): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (params.population_size < 10) {
      errors.push('Population size must be at least 10');
    }
    if (params.population_size > 1000) {
      errors.push('Population size should not exceed 1000');
    }
    if (params.generations < 5) {
      errors.push('Minimum 5 generations required');
    }
    if (params.generations > 10000) {
      errors.push('Maximum 10000 generations allowed');
    }
    if (params.prob_crossover < 0 || params.prob_crossover > 100) {
      errors.push('Crossover probability must be between 0 and 100');
    }
    if (params.prob_mutation < 0 || params.prob_mutation > 100) {
      errors.push('Mutation probability must be between 0 and 100');
    }
    if (params.stable_generations < 1) {
      errors.push('Stable generations must be at least 1');
    }
    if (params.max_delay < 1) {
      errors.push('Max delay must be positive');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Calcula estatísticas de um resultado de schedule
   */
  calculateScheduleStatistics(result: GAResult): any {
    if (!result.schedule || result.schedule.length === 0) {
      return {
        totalDelay: result.totalDelay,
        averageDelay: 0,
        maxDelay: 0,
        minDelay: 0,
        totalVessels: 0,
        docks: 0,
        utilizationRate: 0
      };
    }

    const vessels = result.schedule.flatMap((dock: any) => dock.vessels || []);
    const delays = vessels.map((v: any) => (v.endTime || 0) - (v.vessel?.etd || v.endTime || 0));

    return {
      totalDelay: result.totalDelay,
      averageDelay: delays.length > 0 ? delays.reduce((a: number, b: number) => a + b) / delays.length : 0,
      maxDelay: Math.max(...delays, 0),
      minDelay: Math.min(...delays, 0),
      totalVessels: vessels.length,
      docks: result.schedule.length,
      utilizationRate: this.calculateUtilizationRate(result)
    };
  }

  /**
   * Calcula taxa de utilização dos recursos
   */
  private calculateUtilizationRate(result: GAResult): number {
    if (!result.schedule || result.schedule.length === 0) return 0;

    const totalPotentialHours = result.schedule.reduce((acc: number, dock: any) => {
      const maxEndTime = Math.max(...(dock.vessels || []).map((v: any) => v.endTime || 0), 0);
      return acc + maxEndTime;
    }, 0);

    const usedHours = result.schedule.reduce((acc: number, dock: any) => {
      return acc + (dock.vessels || []).reduce((dockAcc: number, v: any) => {
        return dockAcc + ((v.endTime || 0) - (v.startTime || 0));
      }, 0);
    }, 0);

    return totalPotentialHours > 0 ? (usedHours / totalPotentialHours) * 100 : 0;
  }

  /**
   * Formata tempo em horas para formato HH:MM
   */
  formatTime(hours: number): string {
    if (!hours && hours !== 0) return '--:--';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  /**
   * Formata tempo de execução
   */
  formatExecutionTime(seconds: number): string {
    if (seconds < 60) {
      return `${seconds.toFixed(2)}s`;
    }
    const minutes = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2);
    return `${minutes}m ${secs}s`;
  }
}
