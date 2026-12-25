import type { APIRoute } from 'astro';
import { markdownResponse, renderMarkdown } from '../lib/agent-discovery.mjs';

export const GET: APIRoute = ({ site }) => markdownResponse(renderMarkdown('property/', site, import.meta.env.BASE_URL));
