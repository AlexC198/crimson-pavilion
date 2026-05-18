/**
 * api.js — centralised fetch helpers for Crimson Pavilion
 *
 * The base URL is read from the Vite env variable VITE_API_URL.
 * During local development set it in .env:
 *   VITE_API_URL=http://localhost:5000
 * For production (e.g. Render), point it at your deployed server URL.
 */

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "API error");
  return data;
}

/* ── Menu ────────────────────────────────────────────────── */
export const fetchMenu    = ()          => request("/api/menu");          // grouped
export const fetchMenuFlat= ()          => request("/api/menu/flat");     // flat array
export const createItem   = (body)      => request("/api/menu", { method: "POST", body: JSON.stringify(body) });
export const updateItem   = (id, body)  => request(`/api/menu/${id}`, { method: "PUT",  body: JSON.stringify(body) });
export const deleteItem   = (id)        => request(`/api/menu/${id}`, { method: "DELETE" });

/* ── Orders ──────────────────────────────────────────────── */
export const fetchOrders  = ()          => request("/api/orders");
export const placeOrder   = (body)      => request("/api/orders", { method: "POST", body: JSON.stringify(body) });
export const updateStatus = (id, status)=> request(`/api/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
export const deleteOrder  = (id)        => request(`/api/orders/${id}`, { method: "DELETE" });
