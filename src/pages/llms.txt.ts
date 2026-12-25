import type { APIRoute } from 'astro';
import { renderLlmsTxt } from '../lib/agent-discovery.mjs';

export const GET: APIRoute = ({ site }) => new Response(
  renderLlmsTxt(site, import.meta.env.BASE_URL),
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
