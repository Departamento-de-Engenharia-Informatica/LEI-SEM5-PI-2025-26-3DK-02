import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OperationPlanService {

  private baseUrl = environment.apiUrl + '/operation-plans';

  async save(plan: any): Promise<any> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(plan)
    });

    if (!response.ok) {
      throw new Error('Failed to save operation plan');
    }

    return response.json();
  }

  async getAll(): Promise<any[]> {
    const response = await fetch(this.baseUrl);
    return response.json();
  }

  // operation-plan.service.ts
  async update(data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/${data.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Update failed');
    }

    return response.json();
  }
}
