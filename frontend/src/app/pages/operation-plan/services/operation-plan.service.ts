import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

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

  /* ================= CREATE ================= */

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

  /* ================= READ ================= */

  async getAll(): Promise<any[]> {
    const response = await fetch(this.baseUrl);

    if (!response.ok) {
      throw new Error('Failed to fetch operation plans');
    }

    return response.json();
  }

  async getByDate(date: string): Promise<any[]> {
    const response = await fetch(`${this.baseUrl}?date=${date}`);

    if (!response.ok) {
      throw new Error('Failed to fetch operation plans by date');
    }

    return response.json();
  }

  async getByDateRange(startDate: string, endDate: string): Promise<any[]> {
    const response = await fetch(
      `${this.baseUrl}/range?startDate=${startDate}&endDate=${endDate}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch operation plans by date range');
    }

    return response.json();
  }

  async getByVesselIdentifier(vesselIdentifier: string): Promise<any[]> {
    const response = await fetch(
      `${this.baseUrl}/vessel/${vesselIdentifier}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch operation plans by vessel');
    }

    return response.json();
  }

  /* ================= UPDATE ================= */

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

  /* ================= RESOURCE ALLOCATION ================= */

  async getResourceAllocationSummary(
    resourceType: 'DOCK' | 'CRANE',
    resourceId: string,
    startDate: string,
    endDate: string
  ): Promise<{
    resourceType: string;
    resourceId: string;
    totalAllocatedTime: number;
    numberOfOperations: number;
  }> {

    const response = await fetch(
      `${this.baseUrl}/resource-allocation?resourceType=${resourceType}&resourceId=${resourceId}&startDate=${startDate}&endDate=${endDate}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch resource allocation summary');
    }

    return response.json();
  }

  /* ================= REGENERATE ================= */

  async regenerateForDate(
    date: string,
    algorithm: string,
    author: string,
    overwrite: boolean
  ): Promise<{ created: any[]; message?: string }> {

    const response = await fetch(`${this.baseUrl}/regenerate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, algorithm, author, overwrite })
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.error || 'Failed to regenerate operation plans');
    }

    return response.json();
  }

  /* ================= VVNs WITHOUT PLAN ================= */

  async getVVNsWithoutOperationPlan(date?: string): Promise<any[]> {
    const url = date
      ? `${environment.apiUrl}/vves/missing?date=${date}`
      : `${environment.apiUrl}/vves/missing`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to fetch VVNs without operation plan');
    }

    return response.json();
  }
}
