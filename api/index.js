// Serverless entry point for Vercel
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import suppliersRouter from '../server/dist/routes/suppliers.js';
import invoicesRouter from '../server/dist/routes/invoices.js';
import setupRouter from '../server/dist/routes/setup.js';
import { createSupabaseServerClient } from '../server/dist/lib/supabase.js';

const app = express();

app.use(cors({
  origin: ['http://localhost:5173', 'https://finora-six.vercel.app', '*'],
  credentials: true,
}));
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

app.get('/api/ping', (req, res) => res.json({ message: 'pong' }));
app.use('/api/suppliers', suppliersRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/setup', setupRouter);

app.get('/api/supabase/health', async (req, res) => {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from('suppliers').select('id').limit(1);
    if (error) return res.status(500).json({ ok: false, message: error.message });
    return res.json({ ok: true, sample: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ ok: false, message });
  }
});

export default app;