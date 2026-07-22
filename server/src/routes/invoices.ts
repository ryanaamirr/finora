import { Router } from 'express';
import { createSupabaseServerClient } from '../lib/supabase.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ ok: false, message: error.message });
    }

    return res.json({ ok: true, invoices: data || [] });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ ok: false, message });
  }
});

router.post('/', async (req, res) => {
  try {
    const supabase = createSupabaseServerClient();
    const payload = req.body;
    const { data, error } = await supabase.from('invoices').insert(payload).select('*').single();

    if (error) {
      return res.status(500).json({ ok: false, message: error.message });
    }

    return res.status(201).json({ ok: true, invoice: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ ok: false, message });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const supabase = createSupabaseServerClient();
    const { id } = req.params;
    const { status, journal_entry } = req.body;

    const updateData: Record<string, unknown> = { status };
    if (journal_entry) {
      updateData.journal_entry = journal_entry;
    }

    const { data, error } = await supabase
      .from('invoices')
      .update(updateData)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return res.status(500).json({ ok: false, message: error.message });
    }

    return res.json({ ok: true, invoice: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ ok: false, message });
  }
});

// Seed data using raw fetch to bypass Supabase JS client schema caching
router.post('/seed', async (req, res) => {
  try {
    const rawUrl = (process.env.SUPABASE_URL || '').replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

    if (!rawUrl || !key) {
      return res.status(500).json({ ok: false, message: 'Supabase credentials not configured' });
    }

    const upsertHeaders = {
      'apikey': key,
      'Authorization': `Bearer ${key}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation,resolution=merge-duplicates',
    };

    // Upsert 8 suppliers (insert or update if exists)
    const seedSuppliers = [
      { supply_id: '100000010', category: 'Raw Materials', name: 'Northwind Supplies', status: 'Active', web: 'https://northwind.example.com', sites: [{ street: 'Main St', place: 'Downtown', city: 'Istanbul', contact: 'Aylin Demir', email: 'aylin@northwind.example.com', phone: '+90 212 555 0100', bankName: 'Istanbul Bank', bankTitle: 'Northwind Supplies', bankAccount: '1001001001', bankIban: 'TR100100100100', bankBranch: 'Kadikoy' }] },
      { supply_id: '100000011', category: 'IT & Software', name: 'BluePeak Tech', status: 'Active', web: 'https://bluepeak.example.com', sites: [{ street: 'Levent Ave', place: 'Levent', city: 'Istanbul', contact: 'Can Yilmaz', email: 'can@bluepeak.example.com', phone: '+90 212 555 0200', bankName: 'Garanti Bank', bankTitle: 'BluePeak Tech', bankAccount: '2002002002', bankIban: 'TR200200200200', bankBranch: 'Levent' }] },
      { supply_id: '100000012', category: 'Logistics & Freight', name: 'Harbor Link Logistics', status: 'Hold', web: 'https://harborlink.example.com', sites: [{ street: 'Port Road 42', place: 'Kumport', city: 'Istanbul', contact: 'Deniz Kaya', email: 'deniz@harborlink.example.com', phone: '+90 212 555 0300', bankName: 'Ziraat Bank', bankTitle: 'Harbor Link', bankAccount: '3003003003', bankIban: 'TR300300300300', bankBranch: 'Kumport' }] },
      { supply_id: '100000013', category: 'Professional Services', name: 'Meridian Consulting', status: 'Active', web: 'https://meridian.example.com', sites: [{ street: 'Bagdat Cad. 150', place: 'Goztepe', city: 'Istanbul', contact: 'Ebru Sahin', email: 'ebru@meridian.example.com', phone: '+90 216 555 0400', bankName: 'Is Bankasi', bankTitle: 'Meridian Consulting', bankAccount: '4004004004', bankIban: 'TR400400400400', bankBranch: 'Goztepe' }] },
      { supply_id: '100000014', category: 'Packaging', name: 'EcoPack Corporation', status: 'Active', web: 'https://ecopack.example.com', sites: [{ street: 'Sanayi Cad. 88', place: 'Tuzla', city: 'Istanbul', contact: 'Mehmet Polat', email: 'mehmet@ecopack.example.com', phone: '+90 216 555 0500', bankName: 'Vakif Bank', bankTitle: 'EcoPack Corp', bankAccount: '5005005005', bankIban: 'TR500500500500', bankBranch: 'Tuzla' }] },
      { supply_id: '100000015', category: 'Office & Facilities', name: 'OfficePro Solutions', status: 'Inactive', web: 'https://officepro.example.com', sites: [{ street: 'Mecidiyekoy Mah.', place: 'Sisli', city: 'Istanbul', contact: 'Zeynep Arslan', email: 'zeynep@officepro.example.com', phone: '+90 212 555 0600', bankName: 'Akbank', bankTitle: 'OfficePro', bankAccount: '6006006006', bankIban: 'TR600600600600', bankBranch: 'Sisli' }] },
      { supply_id: '100000016', category: 'Utilities', name: 'Energia Power Co.', status: 'Active', web: 'https://energia.example.com', sites: [{ street: 'Baris Mah. 12', place: 'Umraniye', city: 'Istanbul', contact: 'Ali Koc', email: 'ali@energia.example.com', phone: '+90 216 555 0700', bankName: 'Halk Bank', bankTitle: 'Energia Power', bankAccount: '7007007007', bankIban: 'TR700700700700', bankBranch: 'Umraniye' }] },
      { supply_id: '100000017', category: 'Raw Materials', name: 'Global Textile Ltd.', status: 'Hold', web: 'https://globaltextile.example.com', sites: [{ street: 'Dokumcular Cad. 5', place: 'Kagithane', city: 'Istanbul', contact: 'Fatma Yildiz', email: 'fatma@globaltextile.example.com', phone: '+90 212 555 0800', bankName: 'Fibabanka', bankTitle: 'Global Textile', bankAccount: '8008008008', bankIban: 'TR800800800800', bankBranch: 'Kagithane' }] },
    ];

    // Try upsert - if fails due to duplicate, ignore
    const supRes = await fetch(`${rawUrl}/rest/v1/suppliers`, {
      method: 'POST',
      headers: upsertHeaders,
      body: JSON.stringify(seedSuppliers),
    });

    const supResBody = await supRes.text();
    console.log('Suppliers seed response:', supRes.status, supResBody.substring(0, 200));
    // Continue even if suppliers fail (they may already exist)
    // We re-seed using the JS client which does work for suppliers
    try {
      const { error: supErr } = await createSupabaseServerClient()
        .from('suppliers')
        .upsert(seedSuppliers, { onConflict: 'supply_id', ignoreDuplicates: true });
      if (supErr) console.log('Supplier upsert via JS client:', supErr.message);
    } catch (e) {
      console.log('Supplier upsert fallback note');
    }

    // Seed 10 invoices
    const seedInvoices = [
      { invoice_id: '2607-001', supplier_id: '100000010', site_index: 0, date: '2026-07-01', amount: 4200, remarks: 'Monthly raw materials order', created_by: 'User 1', status: 'Draft' },
      { invoice_id: '2607-002', supplier_id: '100000011', site_index: 0, date: '2026-07-03', amount: 1800, remarks: 'Software license renewal', created_by: 'User 2', status: 'Generated' },
      { invoice_id: '2607-003', supplier_id: '100000012', site_index: 0, date: '2026-07-05', amount: 2100, remarks: 'Freight and shipping', created_by: 'User 1', status: 'Validated' },
      { invoice_id: '2607-004', supplier_id: '100000013', site_index: 0, date: '2026-07-08', amount: 3500, remarks: 'Consulting fee Q3', created_by: 'User 3', status: 'Approved' },
      { invoice_id: '2607-005', supplier_id: '100000014', site_index: 0, date: '2026-07-10', amount: 5600, remarks: 'Packaging bulk order', created_by: 'User 4', status: 'Draft' },
      { invoice_id: '2607-006', supplier_id: '100000015', site_index: 0, date: '2026-07-12', amount: 1200, remarks: 'Office furniture', created_by: 'User 2', status: 'Draft' },
      { invoice_id: '2607-007', supplier_id: '100000016', site_index: 0, date: '2026-07-15', amount: 4800, remarks: 'Utilities Q3', created_by: 'User 5', status: 'Generated' },
      { invoice_id: '2607-008', supplier_id: '100000017', site_index: 0, date: '2026-07-18', amount: 2900, remarks: 'Textile raw materials', created_by: 'User 1', status: 'Validated' },
      { invoice_id: '2607-009', supplier_id: '100000010', site_index: 0, date: '2026-07-20', amount: 7800, remarks: 'Quarterly inventory', created_by: 'User 3', status: 'Approved' },
      { invoice_id: '2607-010', supplier_id: '100000011', site_index: 0, date: '2026-07-21', amount: 1500, remarks: 'Cloud infrastructure', created_by: 'User 2', status: 'Draft' },
    ];

    // Delete existing invoices
    await fetch(`${rawUrl}/rest/v1/invoices?invoice_id=neq.`, {
      method: 'DELETE',
      headers: { 'apikey': key, 'Authorization': `Bearer ${key}` },
    });

    const invRes = await fetch(`${rawUrl}/rest/v1/invoices`, {
      method: 'POST',
      headers: upsertHeaders,
      body: JSON.stringify(seedInvoices),
    });

    if (!invRes.ok) {
      const errBody = await invRes.text();
      return res.status(500).json({ ok: false, message: `Invoice seed error: ${errBody}` });
    }

    return res.status(201).json({
      ok: true,
      message: `Seeded ${seedSuppliers.length} suppliers and ${seedInvoices.length} invoices`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ ok: false, message });
  }
});

export default router;