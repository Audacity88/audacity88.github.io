import type { APIRoute, GetStaticPaths } from 'astro';
import { markdownResponse, publicProjects, renderMarkdown } from '../../../lib/agent-discovery.mjs';

export const getStaticPaths = (() => publicProjects().map((project: { id: string }) => ({
  params: { id: project.id },
}))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params, site }) => markdownResponse(
  renderMarkdown('project', site, import.meta.env.BASE_URL, params.id),
);
