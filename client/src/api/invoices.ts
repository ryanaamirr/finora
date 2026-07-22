import { API_BASE_URL } from './config';

export interface InvoicePayload {
  invoice_id: string;
  supplier_id: string;
  site_index: number;
  date: string;
  amount: number;
  remarks: string;
  created_by: string;
  status: string;
  journal_entry?: Record<string, unknown>;
}

export const invoicesApi = {
  async list() {
    const response = await fetch(`${API_BASE_URL}/api/invoices`);
    return response.json();
  },
  async create(payload: InvoicePayload) {
    const response = await fetch(`${API_BASE_URL}/api/invoices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return response.json();
  },
  async updateStatus(id: string, status: string, journalEntry?: Record<string, unknown>) {
    const response = await fetch(`${API_BASE_URL}/api/invoices/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, journal_entry: journalEntry }),
    });
    return response.json();
  },
  async seed() {
    const response = await fetch(`${API_BASE_URL}/api/invoices/seed`, {
      method: 'POST',
    });
    return response.json();
  },
};