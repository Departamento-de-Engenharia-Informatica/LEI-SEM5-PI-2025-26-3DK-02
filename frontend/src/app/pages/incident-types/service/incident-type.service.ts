import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

/* ================= DTO ================= */

export interface IncidentTypeDTO {
  id: string;
  code: string;
  name: string;
  description?: string;
  severity?: number;
  parentTypeId?: string;
  isActive?: boolean;
  createdBy?: string;
}

/* ================= SERVICE ================= */

@Injectable({
  providedIn: 'root'
})
export class IncidentTypeService {

  private baseUrl = environment.apiUrl + '/incident-types';

  /* ================= CREATE ================= */

  async createIncidentType(
    dto: IncidentTypeDTO,
    createdBy: string
  ): Promise<IncidentTypeDTO> {

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...dto, createdBy })
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.error || 'Failed to create incident type');
    }

    return response.json();
  }

  /* ================= UPDATE ================= */

  async updateIncidentType(
    id: string,
    updates: Partial<IncidentTypeDTO>
  ): Promise<IncidentTypeDTO> {

    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.error || 'Failed to update incident type');
    }

    return response.json();
  }

  /* ================= READ ================= */

  async getIncidentTypeById(id: string): Promise<IncidentTypeDTO> {
    const response = await fetch(`${this.baseUrl}/${id}`);

    if (!response.ok) {
      throw new Error('Incident type not found');
    }

    return response.json();
  }

  async getAllIncidentTypes(): Promise<IncidentTypeDTO[]> {
    const response = await fetch(this.baseUrl);

    if (!response.ok) {
      throw new Error('Failed to fetch incident types');
    }

    return response.json();
  }

  async getIncidentTypesByParent(parentId: string): Promise<IncidentTypeDTO[]> {
    const response = await fetch(`${this.baseUrl}/parent/${parentId}`);

    if (!response.ok) {
      throw new Error('Failed to fetch child incident types');
    }

    return response.json();
  }

  async getRootIncidentTypes(): Promise<IncidentTypeDTO[]> {
    const response = await fetch(`${this.baseUrl}/root`);

    if (!response.ok) {
      throw new Error('Failed to fetch root incident types');
    }

    return response.json();
  }

  async getHierarchy(): Promise<any[]> {
    const response = await fetch(`${this.baseUrl}/hierarchy`);

    if (!response.ok) {
      throw new Error('Failed to fetch incident type hierarchy');
    }

    return response.json();
  }

  /* ================= DEACTIVATE ================= */

  async deactivateIncidentType(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}/deactivate`, {
      method: 'PATCH'
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.error || 'Failed to deactivate incident type');
    }
  }
}
