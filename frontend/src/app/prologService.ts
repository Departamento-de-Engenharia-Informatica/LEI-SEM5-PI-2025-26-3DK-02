import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PrologService {  // Nome com letra maiúscula
  private baseUrl = 'http://localhost:5208';

  constructor() { }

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
}
