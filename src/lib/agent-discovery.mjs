import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const readJson = (name) => JSON.parse(readFileSync(join(process.cwd(), 'src/data', `${name}.json`), 'utf8'));

export const lockedProjectIds = ['eyrie', 'swift-ship', 'witness-lexington', 'model-picker', 'codex-video-vision', 'codex-skills', 'chatgenius', 'tono4'];

export const indexablePages = [
  { path: '', markdown: 'index.md', title: 'Home', summary: 'Dan Gilles sets up AI agents a team can trust, with selected projects and contact links.' },
  { path: 'consulting/', markdown: 'consulting.md', title: 'Consulting', summary: 'AI workflow audits, agent team setup, fractional AI engineering, and related services.' },
  { path: 'hire/', markdown: 'hire.md', title: 'Hire me', summary: 'Full-time AI engineer and forward-deployed engineer roles, with two agent-system case studies.' },
  { path: 'background/', markdown: 'background.md', title: 'Background', summary: 'Background, education, and selected ZeroClaw open-source work.' },
  { path: 'property/', markdown: 'property.md', title: 'Property', summary: 'Help identifying US advisers for a property-operations AI platform in China.' },
  { path: 'now/', markdown: 'now.md', title: 'Now', summary: 'What Dan Gilles is working on now.' },
  { path: 'resume/', markdown: 'resume.md', title: 'Resume', summary: 'Resume: AI engineering, agent infrastructure, open-source work, and education.' },
  { path: 'art/', markdown: 'art.md', title: 'Art', summary: 'Hobby fractal art and photography, with links to the original posts.' },
];

const unindexedMarkdown = ['meet-eve.md', 'work-with-me.md', 'offers.md', 'tested.md'];

export function publicProjects() {
  const projects = readJson('projects').filter((project) => project.hidden !== true).sort((a, b) => a.order - b.order);
  if (projects.map((project) => project.id).join() !== lockedProjectIds.join()) {
    throw new Error('Agent discovery files must use the locked eight-project list.');
  }
  return projects;
}

export function siteUrls(site, base) {
  const origin = new URL(base, site);
  const href = (path) => new URL(path, origin).href;
  return { origin: origin.href, href };
}

export function markdownPathFor(pathname, base) {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (path === normalizedBase) return `${normalizedBase}index.md`;
  const project = path.match(new RegExp(`^${normalizedBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}projects/([a-z0-9-]+)/$`));
  if (project) return `${normalizedBase}projects/${project[1]}/index.md`;
  const page = indexablePages.find((entry) => entry.path && path === `${normalizedBase}${entry.path}`);
  return page ? `${normalizedBase}${page.markdown}` : null;
}

function escapeMd(text) {
  return String(text).replaceAll('\r\n', '\n').trim();
}

function projectMarkdown(project, href) {
  const lines = [
    `# ${project.title}`,
    '',
    `> ${escapeMd(project.oneLiner)}`,
    '',
    escapeMd(project.description),
    '',
    `- HTML page: ${href(`projects/${project.id}/`)}`,
    `- Status: ${project.status}${project.statusLabel ? ` (${project.statusLabel})` : ''}`,
    `- Technologies: ${project.tech.join(', ')}`,
  ];
  if (project.github) lines.push(`- Repository: ${project.github}`);
  if (project.demo) lines.push(`- Demo: ${project.demo}${project.demoLabel ? ` (${project.demoLabel})` : ''}`);
  lines.push(
    '',
    '## The problem',
    '',
    escapeMd(project.caseStudy.problem),
    '',
    '## Contribution',
    '',
    escapeMd(project.caseStudy.built),
    '',
    '## How it is built',
    '',
    escapeMd(project.caseStudy.architecture),
    '',
    '## What was checked',
    '',
    `Eyrie's reported checks · ${project.verificationDate}`,
    '',
    escapeMd(project.verification),
    '',
    escapeMd(project.verificationNote),
    '',
    '## What remains unverified',
    '',
    escapeMd(project.caseStudy.limitations),
    '',
  );
  if (project.images.length) {
    lines.push('## Captured screens', '');
    for (const image of project.images) lines.push(`- ${escapeMd(image.caption)}`);
    lines.push('');
  }
  return `${lines.join('\n')}\n`;
}

function pageMarkdown(path, href) {
  const openSource = readJson('opensource');
  const experience = readJson('experience');
  const art = readJson('art');
  const projects = publicProjects();
  if (path === '') {
    return [
      '# Dan Gilles',
      '',
      '> I set up AI agents your team can trust.',
      '',
      'From an ambiguous brief to a working pilot. Supporting proof includes Eyrie, a local control room for agents, and ZeroClaw, an open-source Rust agent runtime.',
      '',
      `- HTML page: ${href('')}`,
      `- Email: dan@dangilles.dev`,
      `- GitHub: https://github.com/Audacity88`,
      `- Resume: ${href('resume/')}`,
      `- Consulting: ${href('consulting/')}`,
      `- Hire: ${href('hire/')}`,
      '',
      '## Projects',
      '',
      ...projects.map((project) => `- [${project.title}](${href(`projects/${project.id}/index.md`)}): ${project.oneLiner}`),
      '',
    ].join('\n');
  }
  if (path === 'consulting/') {
    return [
      '# Consulting',
      '',
      '> AI workflow audits, agent team setup, fractional AI engineering, and related services.',
      '',
      `HTML page: ${href('consulting/')}`,
      '',
      'Every setup comes with handover documentation you can run and modify yourself.',
      '',
      '## AI workflow audit',
      '',
      'Priced per project. Typical length: one to two weeks. Includes a written audit and one working automation on a real task.',
      '',
      '## AI phone-line setup',
      '',
      '$500 one-time. Setup and handover of an AI phone assistant on a dedicated number. Third-party phone, hosting, and AI usage costs are separate. Ask by email for the current demo line.',
      '',
      '## Agent team setup',
      '',
      'Priced per project. Typical length: three to six weeks, with two weeks of tuning after the agents are in daily use. Sends, payments, and deletes wait for a person to approve.',
      '',
      '## Fractional AI engineer',
      '',
      'Monthly rate on request. A few days a week on one AI product or agent workstream.',
      '',
      '## Personal assistant setup',
      '',
      'About $300 to $600, depending on how long it takes. One session to set up a personal AI assistant with accounts, routines, and approvals.',
      '',
      `Contact: dan@dangilles.dev`,
      '',
    ].join('\n');
  }
  if (path === 'hire/') {
    return [
      '# Hire me',
      '',
      '> Full-time AI engineer or forward-deployed engineer roles in the US.',
      '',
      `HTML page: ${href('hire/')}`,
      '',
      'Dan Gilles is looking for US on-site, hybrid, or US-remote roles, especially in San Francisco, Austin, and New York City. US citizen, willing to relocate. English native; Mandarin professionally fluent.',
      '',
      '## Eyrie',
      '',
      `A local control room so agents on different runtimes can work in one project. ${href('projects/eyrie/index.md')}`,
      '',
      '## Commander',
      '',
      'A Git-backed team of agents with a human gate. Commander is a working system without a public link yet.',
      '',
      `ZeroClaw: ${openSource.count.label}. ${openSource.mergedList}`,
      '',
      'Contact: dan@dangilles.dev',
      '',
    ].join('\n');
  }
  if (path === 'background/') {
    return [
      '# Background and education',
      '',
      '> Background, education, and selected ZeroClaw open-source work.',
      '',
      `HTML page: ${href('background/')}`,
      '',
      'Dan Gilles spent about a decade living and teaching in Beijing before studying computational social science at the University of Chicago. English is native; Mandarin is professionally fluent.',
      '',
      '- University of Chicago, M.A., Computational Social Science, NLP/ML, 2024',
      "- St. John's College, M.A., Eastern Classics, 2022",
      "- St. John's College, B.A., Liberal Arts, Great Books, 2013",
      '',
      '## Open source',
      '',
      `At ZeroClaw, Dan owns code across runtime, tools, gateway, configuration, memory, and cost. ${openSource.count.label}: ${openSource.mergedList}`,
      '',
      ...openSource.pullRequests.map((pr) => `- [${pr.title}](${pr.url}): ${pr.area}, merged ${pr.mergedAt}`),
      '',
    ].join('\n');
  }
  if (path === 'property/') {
    return [
      '# Property operations AI',
      '',
      '> Help identifying US advisers for a property-operations AI platform in China.',
      '',
      `HTML page: ${href('property/')}`,
      '',
      'Dan Gilles is helping a Chinese property operator that manages about 200 residential communities identify US advisers and implementation partners. Contact: dan@dangilles.dev.',
      '',
    ].join('\n');
  }
  if (path === 'now/') {
    return [
      '# Now',
      '',
      '> What Dan Gilles is working on now.',
      '',
      `HTML page: ${href('now/')}`,
      '',
      'Last updated: November 4, 2026.',
      '',
      '- Helping teams put AI agents to work, with people approving sends, payments, and deletes.',
      `- Eyrie: ${href('projects/eyrie/index.md')}`,
      '- ZeroClaw: code owner on an open-source Rust agent runtime.',
      `- Open to AI engineering roles: ${href('hire/')}`,
      '',
      'Contact: dan@dangilles.dev',
      '',
    ].join('\n');
  }
  if (path === 'resume/') {
    const roles = experience.roles.map((job) => {
      const clients = job.clients.map((client) => client.needsDanOk ? client.publicFallback : client.name).filter((name) => name && !name.includes('[CLIENT:'));
      return [
        `### ${job.role}, ${job.organization}`,
        '',
        job.period,
        '',
        job.summary,
        '',
        ...job.highlights.map((highlight) => `- ${highlight}`),
        ...clients.map((name) => `- Partner: ${name}`),
        '',
      ].join('\n');
    });
    return [
      '# Resume',
      '',
      '> AI engineer, agent infrastructure, and developer tools.',
      '',
      `HTML page: ${href('resume/')}`,
      `PDF: ${href('resume.pdf')}`,
      '',
      'AI-native full-stack engineer who builds directly with the people who use the software. Builds agent infrastructure, including Eyrie and Commander, and contributes as a code owner to ZeroClaw.',
      '',
      `${openSource.count.label}: ${openSource.mergedList}`,
      '',
      '## Experience',
      '',
      ...roles,
      '## Education',
      '',
      '- University of Chicago, M.A., Computational Social Science (NLP/ML), 2024',
      "- St. John's College, Santa Fe, M.A., Eastern Classics, 2022",
      "- St. John's College, B.A., Liberal Arts (Great Books), 2013",
      '',
      'Languages: English, native. Mandarin Chinese, professionally fluent.',
      '',
      'Contact: dan@dangilles.dev',
      'GitHub: https://github.com/Audacity88',
      'LinkedIn: https://www.linkedin.com/in/dfgilles',
      '',
    ].join('\n');
  }
  if (path === 'art/') {
    return [
      '# Art',
      '',
      '> Hobby fractal art and photography.',
      '',
      `HTML page: ${href('art/')}`,
      '',
      ...art.map((work) => `- ${work.title}${work.year ? ` (${work.year})` : ''}: ${work.source} ${work.url}`),
      '',
    ].join('\n');
  }
  throw new Error(`No markdown page for ${path}`);
}

export function renderLlmsTxt(site, base) {
  const { href } = siteUrls(site, base);
  const projects = publicProjects();
  return [
    '# Dan Gilles',
    '',
    '> Personal site for Dan Gilles: AI agents, selected projects, resume, consulting, and contact details.',
    '',
    `Base URL: ${href('')}`,
    '',
    'This file is a curated map for agents. HTML pages remain the human versions. Linked Markdown files repeat the same public copy in a simpler format. noindex demo pages are omitted.',
    '',
    '## Projects',
    '',
    ...projects.map((project) => `- [${project.title}](${href(`projects/${project.id}/index.md`)}): ${project.oneLiner} HTML: ${href(`projects/${project.id}/`)}`),
    '',
    '## Pages',
    '',
    ...indexablePages.map((page) => `- [${page.title}](${href(page.markdown)}): ${page.summary} HTML: ${href(page.path)}`),
    '',
    '## Optional',
    '',
    `- [Sitemap](${href('sitemap.xml')}): indexable HTML URLs`,
    `- [Robots](${href('robots.txt')}): crawl rules`,
    '',
  ].join('\n');
}

export function renderMarkdown(kind, site, base, projectId) {
  const { href } = siteUrls(site, base);
  if (kind === 'project') {
    const project = publicProjects().find((item) => item.id === projectId);
    if (!project) throw new Error(`Unknown public project: ${projectId}`);
    return projectMarkdown(project, href);
  }
  return pageMarkdown(kind, href);
}

export function markdownResponse(body) {
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}

export function discoveryOutputs(site, base) {
  const files = {
    'llms.txt': renderLlmsTxt(site, base),
    ...Object.fromEntries(indexablePages.map((page) => [page.markdown, renderMarkdown(page.path, site, base)])),
    ...Object.fromEntries(publicProjects().map((project) => [`projects/${project.id}/index.md`, renderMarkdown('project', site, base, project.id)])),
  };
  for (const name of unindexedMarkdown) {
    if (files[name]) throw new Error(`${name} must stay unpublished`);
  }
  return files;
}
