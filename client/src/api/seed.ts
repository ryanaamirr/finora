import { API_BASE_URL } from './config';

export const seedApi = {
  async seedAll() {
    const response = await fetch(`${API_BASE_URL}/api/invoices/seed`, {
      method: 'POST',
    });
    return response.json();
  },
  async seedSuppliers() {
    const response = await fetch(`${API_BASE_URL}/api/suppliers/seed`, {
      method: 'POST',
    });
    return response.json();
  },
};