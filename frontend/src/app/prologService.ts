import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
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
  // Campos de resposta do backend
  stopReason?: string;
  maxCranesUsed?: number;
}

@Injectable({
  providedIn: 'root'
})
export class PrologService {
  // Injeção do HttpClient (Angular moderno)
  private http = inject(HttpClient);

  // URL ajustada para bater com o Controller C# [Route("api/[controller]")]
  // Assumindo que environment.apiUrl é algo como "http://localhost:5000"
  private baseUrl = `${environment.apiUrl}/api/Prolog`;

  constructor() { }

  // ============================================
  // MÉTODOS EXISTENTES (Adaptados para HttpClient)
  // ============================================

  async getShortestDelay(date: string): Promise<any> {
    try {
      return await firstValueFrom(
        this.http.get(`${this.baseUrl}/shortest_delay`, { params: { date } })
      );
    } catch (error) {
      console.error('Error fetching single-crane schedule:', error);
      return { error: 'Failed to fetch schedule' };
    }
  }

  async getShortestDelayAuto(date: string): Promise<any> {
    try {
      return await firstValueFrom(
        this.http.get(`${this.baseUrl}/shortest_delay_auto`, { params: { date } })
      );
    } catch (error) {
      console.error('Error fetching multi-crane schedule:', error);
      return { error: 'Failed to fetch multi-crane schedule' };
    }
  }

  async compareStrategies(date: string): Promise<any> {
    try {
      return await firstValueFrom(
        this.http.get(`${this.baseUrl}/compare_strategies`, { params: { date } })
      );
    } catch (error) {
      console.error('Error fetching comparison:', error);
      return { error: 'Failed to fetch comparison' };
    }
  }

  async getHeuristic(type: string, date: string): Promise<any> {
    try {
      return await firstValueFrom(
        this.http.get(`${this.baseUrl}/heuristic`, { params: { date, type } })
      );
    } catch (error) {
      console.error('Error fetching heuristic:', error);
      return { error: 'Failed to fetch heuristic' };
    }
  }

  async getAutoSchedule(date: string): Promise<any> {
    try {
      // Nota: Verifica se a rota no backend é mesmo esta.
      // Se estiver no PrologController, deve ser /api/Prolog/planning/...
      // Se for outro controller, ajusta a URL aqui.
      return await firstValueFrom(
        this.http.get(`${this.baseUrl}/planning/operation-plans/auto`, { params: { date } })
      );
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
      // Converte o objeto de parâmetros para HttpParams
      let httpParams = new HttpParams().set('date', date);

      Object.keys(params).forEach(key => {
        httpParams = httpParams.set(key, (params as any)[key].toString());
      });

      const response: any = await firstValueFrom(
        this.http.get(`${this.baseUrl}/genetic_algorithm`, { params: httpParams })
      );

      return {
        ...response,
        algorithm: 'genetic_algorithm',
        parameters: params,
        // Garante compatibilidade de campos
        stoppedReason: response.stopReason || response.stoppedReason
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
   * (Mantido fetch para leitura de stream manual)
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
          // Processa múltiplas linhas se vierem juntas
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.trim()) {
              try {
                const event = JSON.parse(line);

                if (onProgress) {
                  onProgress(event);
                }

                // Se o backend enviar um evento final com o resultado completo
                if (event.final || event.schedule) {
                  result = { ...result, ...event };
                }
              } catch (e) {
                // Ignora linhas incompletas no stream
              }
            }
          }
        }
        return result;
      }

      // Fallback se não for stream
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
      const params = {
        date,
        ga_population: gaParams.population_size,
        ga_generations: gaParams.generations,
        ga_crossover: gaParams.prob_crossover,
        ga_mutation: gaParams.prob_mutation
      };

      return await firstValueFrom(
        this.http.get(`${this.baseUrl}/compare_all_algorithms`, { params })
      );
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
    if (params.prob_crossover < 0 || params.prob_crossover > 100) errors.push('Crossover % must be 0-100');
    if (params.prob_mutation < 0 || params.prob_mutation > 100) errors.push('Mutation % must be 0-100');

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
    // Ajuste seguro: alguns vessels podem não ter etd definido se houver erro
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

    // Calcula tempo total disponível (do tempo 0 até ao último navio sair da doca mais tardia)
    // Ou soma os tempos de operação vs tempos parados

    // Simplificado: Soma das durações das operações / (NumDocas * TempoTotalOperação)
    const allEndTimes = result.schedule.flatMap((d: any) =>
      (d.vessels || []).map((v: any) => v.endTime || 0)
    );
    const maxTime = Math.max(...allEndTimes, 1); // Evitar divisão por zero
    const totalCapacity = result.schedule.length * maxTime;

    const usedTime = result.schedule.reduce((acc: number, dock: any) => {
      return acc + (dock.vessels || []).reduce((dAcc: number, v: any) => {
        return dAcc + ((v.endTime || 0) - (v.startTime || 0));
      }, 0);
    }, 0);

    return (usedTime / totalCapacity) * 100;
  }


  public formatTime(hours: number): string {

    const days = Math.floor(hours / 24);
    const hrs = Math.floor(hours % 24);
    const mins = Math.floor((hours * 60) % 60);

    return `${days}d ${hrs}h ${mins}m`;
  }

  public formatExecutionTime(seconds: number): string {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${hrs}h ${mins}m ${secs}s`;
  }
}
