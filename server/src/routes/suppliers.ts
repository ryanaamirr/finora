import { Router } from 'express';
import { createSupabaseServerClient } from '../lib/supabase.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from('suppliers').select('*').order('supply_id', { ascending: true });

    if (error) {
      return res.status(500).json({ ok: false, message: error.message });
    }

    return res.json({ ok: true, suppliers: data || [] });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ ok: false, message });
  }
});

router.post('/', async (req, res) => {
  try {
    const supabase = createSupabaseServerClient();
    const payload = req.body;

    const { data, error } = await supabase.from('suppliers').insert(payload).select('*').single();

    if (error) {
      return res.status(500).json({ ok: false, message: error.message });
    }

    return res.status(201).json({ ok: true, supplier: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ ok: false, message });
  }
});

router.post('/seed', async (req, res) => {
  try {
    const supabase = createSupabaseServerClient();
    const seedRows = [
      {
        supply_id: '100000010',
        category: 'Raw Materials',
        name: 'Northwind Supplies',
        status: 'Active',
        web: 'https://northwind.example.com',
        sites: [{ street: 'Main St', place: 'Downtown', city: 'Istanbul', contact: 'Aylin', email: 'aylin@example.com', phone: '+90 212 555 0100', bankName: 'Istanbul Bank', bankTitle: 'Northwind Supplies', bankAccount: '1001001001', bankIban: 'TR100100100100', bankBranch: 'Kadikoy' }],
      },
      {
        supply_id: '100000011',
        category: 'IT & Software',
        name: 'BluePeak Tech',
        status: 'Hold',
        web: 'https://bluepeak.example.com',
        sites: [{ street: 'Levent Ave', place: 'Levent', city: 'Istanbul', contact: 'Can', email: 'can@example.com', phone: '+90 212 555 0200', bankName: 'Garanti Bank', bankTitle: 'BluePeak Tech', bankAccount: '2002002002', bankIban: 'TR200200200200', bankBranch: 'Levent' }],
      },
      {
        supply_id: '100000012',
        category: 'Logistics & Freight',
        name: 'Harbor Link',
        status: 'Inactive',
        web: 'https://harborlink.example.com',
        sites: [{ street: 'Port Road', place: 'Kumport', city: 'Istanbul', contact: 'Deniz', email: 'deniz@example.com', phone: '+90 212 555 0300', bankName: 'Ziraat Bank', bankTitle: 'Harbor Link', bankAccount: '3003003003', bankIban: 'TR300300300300', bankBranch: 'Kumport' }],
      },
    ];

    const { data, error } = await supabase.from('suppliers').upsert(seedRows, { onConflict: 'supply_id' }).select('*');

    if (error) {
      return res.status(500).json({ ok: false, message: error.message });
    }

    return res.status(201).json({ ok: true, suppliers: data || [] });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ ok: false, message });
  }
});

export default router;
