import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

export interface OperationDTO {
  dock?: string;
  vesselName?: string;
  startTime?: number;
  endTime?: number;
  cranesUsed?: number;
}

export interface UpdateOperationPlanDTO {
  date?: string;
  algorithm?: string;
  totalDelay?: number;
  operations?: OperationDTO[];
  changeReason: string;
  updatedBy?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OperationPlanService {

  private baseUrl = environment.apiUrl + '/operation-plans';

  async save(plan: any): Promise<any> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(plan)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.error || 'Failed to save operation plan');
    }

    return response.json();
  }

  async getAll(): Promise<any[]> {
    const response = await fetch(this.baseUrl);
    return response.json();
  }

  // Update sem enviar o ID no body
  async update(id: string, body: UpdateOperationPlanDTO): Promise<any> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.error || 'Update failed');
    }

    return response.json();
  }
}
