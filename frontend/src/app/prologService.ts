import { Injectable } from '@angular/core';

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
  // Campos de resposta do backend
  stopReason?: string;
  maxCranesUsed?: number;
}

@Injectable({
  providedIn: 'root'
})
export class PrologService {

  private baseUrl = 'http://localhost:8080'
  constructor() {
    console.log('PrologService Base URL:', this.baseUrl);
  }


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

  async getHeuristic(type: string, date: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/heuristic?date=${date}&type=${type}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching heuristic:', error);
      return { error: 'Failed to fetch heuristic' };
    }
  }

  async getAutoSchedule(date: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/planning/operation-plans/auto?date=${date}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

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
   */
  async getGeneticAlgorithmSchedule(
    date: string,
    params: GAParameters
  ): Promise<GAResult> {
    try {
      // Constrói a URL com query parameters
      const url = new URL(`${this.baseUrl}/genetic_algorithm`);
      url.searchParams.append('date', date);
      url.searchParams.append('population_size', params.population_size.toString());
      url.searchParams.append('generations', params.generations.toString());
      url.searchParams.append('prob_crossover', params.prob_crossover.toString());
      url.searchParams.append('prob_mutation', params.prob_mutation.toString());
      url.searchParams.append('stable_generations', params.stable_generations.toString());
      url.searchParams.append('max_delay', params.max_delay.toString());
      url.searchParams.append('strategy', params.strategy);

      console.log('Calling GA:', url.toString());

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      return {
        ...result,
        algorithm: 'genetic_algorithm',
        parameters: params,
        // Garante compatibilidade de campos
        stoppedReason: result.stopReason || result.stoppedReason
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
   * Executa GA com streaming de progresso via POST
   */
  async getGeneticAlgorithmWithProgress(
    date: string,
    params: GAParameters,
    onProgress?: (event: any) => void
  ): Promise<GAResult> {
    try {
      // Constrói URL com parâmetros query
      const url = new URL(`${this.baseUrl}/genetic_algorithm_stream`);
      url.searchParams.append('date', date);
      url.searchParams.append('strategy', params.strategy);

      const response = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(params)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Leitura do Stream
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

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.trim()) {
              try {
                const event = JSON.parse(line);
                if (onProgress) onProgress(event);
                if (event.final || event.schedule) {
                  result = { ...result, ...event };
                }
              } catch (e) { }
            }
          }
        }
        return result;
      }
      return await response.json();
    } catch (error) {
      console.error('Error executing genetic algorithm with progress:', error);
      return {
        error: 'Connection failed',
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
      const url = new URL(`${this.baseUrl}/compare_all_algorithms`);

      // 1. Data
      url.searchParams.append('date', date);

      // 2. Parâmetros do AG (Nomes corrigidos para igualar ao C#)
      url.searchParams.append('population_size', gaParams.population_size.toString());
      url.searchParams.append('generations', gaParams.generations.toString());

      // 3. Estratégia (CRÍTICO para o Multi-Crane funcionar na comparação)
      // Se o gaParams.strategy for undefined, assume 'multi'
      url.searchParams.append('strategy', gaParams.strategy || 'multi');

      // 4. Time Limit (Fixo em 2s ou 5s para a comparação não demorar muito)
      url.searchParams.append('time_limit', '2.0');

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error comparing algorithms:', error);
      return { error: 'Failed to compare algorithms' };
    }
  }

  // ============================================
  // UTILITÁRIOS (Lógica de Frontend pura)
  // ============================================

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
        return { ...base, population_size: 20, generations: 30, stable_generations: 10 };
      case 'thorough':
        return { ...base, population_size: 100, generations: 300, stable_generations: 50 };
      case 'balanced':
      default:
        return base;
    }
  }

  validateGAParameters(params: GAParameters): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (params.population_size < 2) errors.push('Population must be >= 2');
    if (params.population_size > 1000) errors.push('Population max 1000');
    if (params.generations < 1) errors.push('Generations must be >= 1');
    if (params.generations > 10000) errors.push('Generations max 10000');
    if (params.prob_crossover < 0 || params.prob_crossover > 100) errors.push('Crossover % must be 0-100');
    if (params.prob_mutation < 0 || params.prob_mutation > 100) errors.push('Mutation % must be 0-100');
    if (params.stable_generations < 1) errors.push('Stable generations must be >= 1');
    if (params.max_delay < 1) errors.push('Max delay must be positive');

    return { isValid: errors.length === 0, errors };
  }

  calculateScheduleStatistics(result: GAResult): any {
    if (!result.schedule || result.schedule.length === 0) {
      return {
        totalDelay: result.totalDelay,
        averageDelay: 0,
        maxDelay: 0,
        utilizationRate: 0
      };
    }

    const vessels = result.schedule.flatMap((dock: any) => dock.vessels || []);
    const delays = vessels.map((v: any) => {
      const etd = v.vessel?.etd ?? v.endTime;
      return Math.max(0, (v.endTime || 0) - etd);
    });

    const totalDelay = delays.reduce((a: number, b: number) => a + b, 0);

    return {
      totalDelay: result.totalDelay ?? totalDelay,
      averageDelay: vessels.length > 0 ? totalDelay / vessels.length : 0,
      maxDelay: Math.max(...delays, 0),
      totalVessels: vessels.length,
      docks: result.schedule.length,
      utilizationRate: this.calculateUtilizationRate(result)
    };
  }

  private calculateUtilizationRate(result: GAResult): number {
    if (!result.schedule || result.schedule.length === 0) return 0;

    const allEndTimes = result.schedule.flatMap((d: any) =>
      (d.vessels || []).map((v: any) => v.endTime || 0)
    );
    const maxTime = Math.max(...allEndTimes, 1);
    const totalCapacity = result.schedule.length * maxTime;

    const usedTime = result.schedule.reduce((acc: number, dock: any) => {
      return acc + (dock.vessels || []).reduce((dAcc: number, v: any) => {
        return dAcc + ((v.endTime || 0) - (v.startTime || 0));
      }, 0);
    }, 0);

    return totalCapacity > 0 ? (usedTime / totalCapacity) * 100 : 0;
  }

  // ============================================
  // NOVOS MÉTODOS DE FORMATAÇÃO
  // ============================================

  public formatTime(hours: number): string {
    const days = Math.floor(hours / 24);
    const hrs = Math.floor(hours % 24);
    const mins = Math.floor((hours * 60) % 60);

    // Formatação condicional para ficar mais limpo
    if (days > 0) return `${days}d ${hrs}h ${mins}m`;
    return `${hrs}h ${mins}m`;
  }

  public formatExecutionTime(seconds: number): string {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = (seconds % 60).toFixed(2); // Arredondar segundos

    if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  }
}
