import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const normalizeSupabaseUrl = (value: string | undefined) => {
  if (!value) return '';
  return value.replace(/\/+$/, '').replace(/\/rest\/v1\/?$/, '');
};

const supabaseUrl = normalizeSupabaseUrl(process.env.SUPABASE_URL);
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase environment variables are not set.');
}

export const createSupabaseServerClient = () => {
  return createSupabaseClient(supabaseUrl || '', supabaseKey || '', {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
};
