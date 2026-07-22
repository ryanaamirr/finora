import { API_BASE_URL } from './config';

export interface SupplierPayload {
  supply_id: string;
  category: string;
  name: string;
  status: string;
  web?: string;
  sites?: Array<Record<string, string>>;
}

export const suppliersApi = {
  async list() {
    const response = await fetch(`${API_BASE_URL}/api/suppliers`);
    return response.json();
  },
  async create(payload: SupplierPayload) {
    const response = await fetch(`${API_BASE_URL}/api/suppliers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return response.json();
  },
};