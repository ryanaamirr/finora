import { Router } from 'express';
import { createSupabaseServerClient } from '../lib/supabase.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const supabase = createSupabaseServerClient();

    // Create suppliers table if not exists using raw SQL
    const createSuppliersSQL = `
      CREATE TABLE IF NOT EXISTS public.suppliers (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        supply_id TEXT UNIQUE NOT NULL,
        category TEXT NOT NULL DEFAULT 'Other',
        name TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'Active',
        web TEXT DEFAULT '',
        sites JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMPTZ DEFAULT now()
      );
    `;

    const { error: err1 } = await supabase.rpc('exec_sql', { sql: createSuppliersSQL });
    // If rpc fails, try direct query hook
    if (err1) {
      console.log('RPC not available, trying REST...');
    }

    // Create invoices table
    const createInvoicesSQL = `
      CREATE TABLE IF NOT EXISTS public.invoices (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        invoice_id TEXT UNIQUE NOT NULL,
        supplier_id TEXT NOT NULL DEFAULT '',
        site_index INTEGER DEFAULT 0,
        date TEXT NOT NULL DEFAULT '',
        amount NUMERIC DEFAULT 0,
        remarks TEXT DEFAULT '',
        created_by TEXT DEFAULT '',
        status TEXT DEFAULT 'Draft',
        journal_entry JSONB DEFAULT NULL,
        created_at TIMESTAMPTZ DEFAULT now()
      );
    `;

    // Since RPC might not be available, we'll try a regular query approach
    // Check if tables exist by querying them
    const { data: supCheck, error: supErr } = await supabase.from('suppliers').select('id').limit(1);
    const { data: invCheck, error: invErr } = await supabase.from('invoices').select('id').limit(1);

    const result: Record<string, unknown> = {
      ok: true,
      suppliers_table_exists: !supErr || supErr?.message?.includes('relation') === false,
      invoices_table_exists: !invErr || invErr?.message?.includes('relation') === false,
    };

    if (supErr && supErr.message?.includes('relation "suppliers" does not exist')) {
      result.suppliers_table_exists = false;
      result.suppliers_message = 'Suppliers table not found. Please create it in Supabase SQL editor.';
    }

    if (invErr && invErr.message?.includes('relation "invoices" does not exist')) {
      result.invoices_table_exists = false;
      result.invoices_message = 'Invoices table not found. Please create it in Supabase SQL editor.';
      result.invoices_sql = `
-- Run this in your Supabase SQL Editor:
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id TEXT UNIQUE NOT NULL,
  supplier_id TEXT NOT NULL DEFAULT '',
  site_index INTEGER DEFAULT 0,
  date TEXT NOT NULL DEFAULT '',
  amount NUMERIC DEFAULT 0,
  remarks TEXT DEFAULT '',
  created_by TEXT DEFAULT '',
  status TEXT DEFAULT 'Draft',
  journal_entry JSONB DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
      `.trim();
    }

    return res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ ok: false, message });
  }
});

// Provide SQL to create tables
router.get('/sql', (req, res) => {
  const sql = `
-- ============================================================
-- FINORA Database Setup - Run this in Supabase SQL Editor
-- ============================================================

-- 1. Create suppliers table
CREATE TABLE IF NOT EXISTS public.suppliers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  supply_id TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL DEFAULT 'Other',
  name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Active',
  web TEXT DEFAULT '',
  sites JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create invoices table
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id TEXT UNIQUE NOT NULL,
  supplier_id TEXT NOT NULL DEFAULT '',
  site_index INTEGER DEFAULT 0,
  date TEXT NOT NULL DEFAULT '',
  amount NUMERIC DEFAULT 0,
  remarks TEXT DEFAULT '',
  created_by TEXT DEFAULT '',
  status TEXT DEFAULT 'Draft',
  journal_entry JSONB DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Enable Row Level Security (optional, disable for simplicity)
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- 4. Allow all operations for anon key (dev only!)
CREATE POLICY "Allow all on suppliers" ON public.suppliers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on invoices" ON public.invoices FOR ALL USING (true) WITH CHECK (true);

-- 5. Create indexes
CREATE INDEX IF NOT EXISTS idx_suppliers_supply_id ON public.suppliers(supply_id);
CREATE INDEX IF NOT EXISTS idx_invoices_invoice_id ON public.invoices(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON public.invoices(status);
  `.trim();

  res.type('text/plain').send(sql);
});

export default router;