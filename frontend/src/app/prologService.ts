import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class prologService {

  private baseUrl = 'http://localhost:5208'; // Porta do SWI-Prolog HTTP Server

  constructor() { }

  async getShortestDelay(date: string) {
    try {
      const res = await fetch(`${this.baseUrl}/shortest_delay?date=${date}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(err);
      }

      const data = await res.json();
      return data;
    } catch (err) {
      console.error('Error calling PROLOG endpoint', err);
      return null;
    }
  }
}
