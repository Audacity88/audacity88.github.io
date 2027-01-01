import type { APIRoute } from 'astro';
import { markdownResponse, renderMarkdown } from '../lib/agent-discovery.mjs';

export const GET: APIRoute = ({ site }) => markdownResponse(renderMarkdown('working-on/', site, import.meta.env.BASE_URL));
