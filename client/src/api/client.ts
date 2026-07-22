import { API_BASE_URL } from './config';

export const api = {
  async ping() {
    const response = await fetch(`${API_BASE_URL}/api/ping`);
    return response.json();
  },
  async supabaseHealth() {
    const response = await fetch(`${API_BASE_URL}/api/supabase/health`);
    return response.json();
  },
};