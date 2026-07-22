// API base URL configuration
// In development: Vite proxy handles /api -> localhost:4000
// In production (Vercel): API is at same domain under /api/*
// Override with VITE_API_BASE_URL env var if needed
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';