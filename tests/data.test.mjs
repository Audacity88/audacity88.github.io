import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertHiddenProjectsAbsent } from '../scripts/check-hidden-projects.mjs';
import { illustrativeCacheCost } from '../src/lib/illustrative-cache-cost.mjs';

const directory = new URL('../src/data/', import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(`${name}.json`, directory), 'utf8'));
const text = (value, label) => assert.ok(typeof value === 'string' && value.trim(), `${label} must be a nonempty string`);
const object = (value) => assert.ok(value && typeof value === 'object' && !Array.isArray(value), 'Expected an object');
const texts = (value, label) => {
  assert.ok(Array.isArray(value), `${label} must be an array`);
  value.forEach((item) => text(item, label));
};
const unique = (items, field) => assert.equal(new Set(items.map((item) => item[field])).size, items.length, `${field} must be unique`);
const excludedText = /ctm-system|cliktok/i;
const excludedProjectText = /superbuilders|ctm-system|cliktok/i;
const date = (value) => {
  assert.match(value, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new Date(value).toISOString().slice(0, 10), value);
};
const github = (value) => {
  const url = new URL(value);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.host, 'github.com');
  assert.equal(url.username + url.password, '');
  assert.match(url.pathname, /^\/[\w.-]+\/[\w.-]+(?:\/|$)/, 'GitHub links must identify a repository');
};

// Check links in every JSON field, including prose notes and future data files.
function checkLinks(value) {
  if (typeof value === 'string') {
    for (const link of value.matchAll(/https?:\/\/[^\s"<>]+/gi)) {
      const url = new URL(link[0]);
      assert.equal(url.protocol, 'https:', `Use HTTPS: ${link[0]}`);
      assert.equal(url.username + url.password, '', 'Do not embed credentials in URLs');
      const decoded = decodeURIComponent(url.href).toLowerCase();
      assert.doesNotMatch(decoded, excludedProjectText, 'Private and contract project links are prohibited');
    }
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach(checkLinks);
  }
}

test('all data files parse and contain no prohibited links', () => {
  for (const name of readdirSync(directory).filter((name) => name.endsWith('.json'))) {
    checkLinks(JSON.parse(readFileSync(new URL(name, directory), 'utf8')));
  }
});

test('source files and pass notes retain the content exclusions', () => {
  const root = new URL('../', import.meta.url);
  const ignored = new Set(['.git', '.astro', 'node_modules', 'dist']);
  function inspect(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const file = new URL(entry.name, directory);
      if (entry.isDirectory()) {
        if (!ignored.has(entry.name)) inspect(new URL(`${entry.name}/`, directory));
      } else if (entry.isFile() && /\.(?:md|mjs|ts|json|astro|css|yml|yaml|svg|txt)$/.test(entry.name)
        && file.href !== import.meta.url && entry.name !== 'package-lock.json') {
        const content = file.href === new URL('projects.json', directory).href
          ? JSON.stringify(read('projects').filter((project) => project.hidden !== true))
          : readFileSync(file, 'utf8');
        assert.doesNotMatch(content, excludedText, `Excluded content in ${file.pathname}`);
      }
    }
  }
  inspect(root);
});

test('projects have complete cards and detail pages with valid states and URLs', () => {
  const allProjects = read('projects');
  assert.ok(Array.isArray(allProjects) && allProjects.length);
  unique(allProjects, 'id');
  assert.ok(allProjects.every((project) => project.hidden !== true), 'The locked list contains only visible projects');
  const projects = allProjects.filter((project) => project.hidden !== true);
  assert.deepEqual(projects.map((project) => project.id), ['eyrie', 'swift-ship', 'witness-lexington', 'model-picker', 'codex-video-vision', 'codex-skills', 'chatgenius', 'tono4']);
  assert.deepEqual([...projects].sort((a, b) => a.order - b.order).map((project) => project.id), projects.map((project) => project.id), 'Rendered order must match the locked list');
  unique(projects, 'order');
  for (const project of projects) {
    object(project);
    for (const field of ['id', 'title', 'oneLiner', 'description', 'verification', 'verificationNote', 'notes']) text(project[field], field);
    object(project.caseStudy);
    for (const field of ['problem', 'built', 'architecture', 'limitations']) text(project.caseStudy[field], `case study ${field}`);
    texts(project.caseStudy.sourceNotes, 'case study sources');
    assert.ok(project.caseStudy.sourceNotes.length, 'Case studies need source provenance');
    date(project.verificationDate);
    for (const field of ['statusLabel', 'demoLabel']) if (project[field] !== undefined) text(project[field], field);
    if (project.demoLabel !== undefined) assert.notEqual(project.demo, null);
    assert.match(project.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.doesNotMatch(JSON.stringify(project), excludedProjectText, 'Project IDs and all project text must respect exclusions');
    texts(project.tech, 'tech');
    assert.ok(project.tech.length);
    if (project.id === 'model-picker') assert.equal(project.github, null, 'Model Picker code is local only; no repo link');
    else github(project.github);
    assert.ok(['pending-verification', 'verified', 'demo-down'].includes(project.status));
    assert.equal(typeof project.featured, 'boolean');
    assert.ok(Number.isInteger(project.order) && project.order > 0);
    assert.ok(project.demo === null || typeof project.demo === 'string');
    if (project.demo !== null) assert.equal(new URL(project.demo).protocol, 'https:');
    if (project.status === 'demo-down') assert.equal(project.demo, null);
    {
      assert.ok(Array.isArray(project.images));
      for (const image of project.images) {
        assert.ok(Array.isArray(image.sources) && image.sources.length);
        unique(image.sources, 'width');
        for (const source of image.sources) {
          assert.ok(Number.isInteger(source.width) && source.width > 0 && source.width <= image.width);
        }
        for (const src of [image.src, ...image.sources.map((source) => source.src)]) {
          assert.match(src, /^\/(?!\/)/);
          assert.ok(!src.split('/').includes('..'), 'Image paths must stay within public/');
          assert.ok(statSync(new URL(`../public${src}`, import.meta.url)).isFile(), 'Image must exist');
        }
        text(image.alt, 'image alt');
        text(image.caption, 'image caption');
        for (const field of ['width', 'height']) assert.ok(Number.isInteger(image[field]) && image[field] > 0);
      }
    }
  }
});

test('generated-output guard rejects hidden titles, IDs, metadata, and routes', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'portfolio-hidden-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  // Use a synthetic hidden record so the guard runs even when every real project is visible.
  const projects = [{ id: 'fixture-private', title: 'Private fixture', hidden: true, status: 'draft' }];
  for (const project of projects) {
    for (const [name, content] of [
      ['index.html', `<h1>${project.title}</h1>`],
      ['index.html', `<meta property="og:title" content="${project.title}">`],
      ['index.html', `<a href="/projects/${project.id}/">Project</a>`],
      ['sitemap.xml', `<loc>https://example.com/projects/${project.id}/</loc>`],
    ]) {
      const file = join(root, name);
      writeFileSync(file, content);
      assert.throws(() => assertHiddenProjectsAbsent(root, projects), /Hidden project/);
      rmSync(file);
    }
    const route = join(root, project.id);
    mkdirSync(route);
    assert.throws(() => assertHiddenProjectsAbsent(root, projects), /Hidden project path/);
    rmSync(route, { recursive: true });
  }
  writeFileSync(join(root, 'index.html'), '<h1>Selected work</h1>');
  assert.doesNotThrow(() => assertHiddenProjectsAbsent(root, projects));
});

test('built HTML and other generated text contain no hidden project titles or IDs', {
  skip: !existsSync(new URL('../dist/', import.meta.url)) && 'No build yet; every build also runs this guard through check:links',
}, () => {
  const root = fileURLToPath(new URL('../dist/', import.meta.url));
  assertHiddenProjectsAbsent(root, read('projects'));
  function inspect(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name);
      if (entry.isDirectory()) inspect(path);
      else if (/\.(?:html|xml|json|webmanifest|svg|txt|js|css)$/i.test(entry.name)) {
        assert.doesNotMatch(readFileSync(path, 'utf8'), excludedText, 'Excluded content in generated output');
      }
    }
  }
  inspect(root);
});

test('experience retains its required fields and approval safeguards', () => {
  const experience = read('experience');
  object(experience);
  assert.equal(experience.reviewStatus, 'approved');
  text(experience.notes, 'experience notes');
  assert.ok(Array.isArray(experience.roles) && experience.roles.length);
  unique(experience.roles, 'id');
  for (const role of experience.roles) {
    object(role);
    for (const field of ['id', 'role', 'organization', 'period', 'summary']) text(role[field], field);
    assert.equal(typeof role.notes, 'string');
    if (role.needsDanOk !== undefined) assert.equal(typeof role.needsDanOk, 'boolean');
    if (role.id === 'superbuilders') {
      assert.equal(role.needsDanOk, false);
      assert.deepEqual(role.clients.map((client) => client.name), ['Bill of Rights Institute'], 'Only the approved client may be named');
      assert.ok(role.highlights.some((item) => item.includes('39 students')));
    }
    texts(role.highlights, 'highlights');
    assert.ok(Array.isArray(role.clients));
    for (const client of role.clients) {
      object(client);
      text(client.name, 'client name');
      text(client.publicFallback, 'client fallback');
      assert.equal(typeof client.needsDanOk, 'boolean');
      assert.doesNotMatch(client.publicFallback, /\[CLIENT:|needs Dan OK/i);
      if (client.name.includes('[CLIENT:')) assert.equal(client.needsDanOk, true);
    }
  }
});

test('built resume preserves experience copy and client approval fallbacks', {
  skip: !existsSync(new URL('../dist/', import.meta.url)) && 'No build yet',
}, () => {
  const experience = read('experience');
  for (const path of ['background/index.html']) {
    const html = readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /\[CLIENT:|needs Dan OK/i, 'Never render approval placeholders');
    for (const role of experience.roles) {
      for (const value of [role.role, role.organization, role.period, role.summary, ...role.highlights]) {
        assert.ok(html.includes(value), `${path} must retain approved experience copy`);
      }
      for (const client of role.clients) {
        if (client.needsDanOk) {
          assert.ok(html.includes(client.publicFallback), `${path} must use the neutral client fallback`);
          const name = client.name.replace(/^\[CLIENT:\s*|,\s*needs Dan OK\]$/g, '');
          assert.ok(!html.includes(name), `${path} must not disclose a pending client name`);
        }
      }
    }
  }
});

test('open-source data uses the approved total and matching upstream PR links', () => {
  const source = read('opensource');
  assert.equal(source.repository, 'zeroclaw-labs/zeroclaw');
  assert.equal(source.url, `https://github.com/${source.repository}`);
  assert.equal(source.mergedList, `${source.url}/pulls?q=is%3Apr+author%3AAudacity88+is%3Amerged`);
  date(source.verifiedAsOf);
  object(source.count);
  assert.ok(Number.isInteger(source.count.value) && source.count.value >= 0);
  assert.equal(source.count.display, true);
  assert.equal(source.count.label, '750+ merged pull requests');
  text(source.count.notes, 'count notes');
  assert.ok(Array.isArray(source.pullRequests) && source.pullRequests.length);
  unique(source.pullRequests, 'number');
  for (const pr of source.pullRequests) {
    assert.ok(Number.isInteger(pr.number) && pr.number > 0);
    text(pr.title, 'PR title');
    text(pr.area, 'PR area');
    date(pr.mergedAt);
    assert.equal(pr.url, `${source.url}/pull/${pr.number}`);
    if (pr.summary !== undefined) text(pr.summary, 'PR explanation');
  }
});

test('public copy drops retired GitHub URLs and the ZeroCode typo', () => {
  const roots = [new URL('../src/', import.meta.url), new URL('../public/', import.meta.url)];
  const chunks = [];
  function walk(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const file = new URL(entry.name, folder);
      if (entry.isDirectory()) walk(new URL(`${entry.name}/`, folder));
      else if (/\.(?:astro|json|svg|css|mjs|ts|txt)$/i.test(entry.name)) chunks.push(readFileSync(file, 'utf8'));
    }
  }
  for (const root of roots) walk(root);
  const source = chunks.join('\n');
  assert.doesNotMatch(source, /github\.com\/ZeroClaw\/zeroclaw/i);
  assert.doesNotMatch(source, /github\.com\/community\/maintainers/i);
  assert.doesNotMatch(source, /ZeroCode/);
  assert.match(source, /github\.com\/zeroclaw-labs\/zeroclaw/);
  assert.match(source, /Member of the GitHub Maintainers community\./);
});

test('Model Picker and Witness Lexington stay neutral', () => {
  const projects = read('projects');
  for (const id of ['model-picker', 'witness-lexington']) {
    const project = projects.find((item) => item.id === id);
    assert.ok(project && project.hidden !== true, `${id} must be visible`);
    assert.doesNotMatch(JSON.stringify(project), /superbuilders|teammate|bill of rights|[\u201c\u201d]/i);
  }
  const picker = projects.find((item) => item.id === 'model-picker');
  assert.equal(picker.github, null);
  assert.equal(picker.demo, null);
  assert.doesNotMatch(JSON.stringify(picker), /https?:\/\//i, 'No repository or demo links embedded in Model Picker copy');
});

test('built pages retain the locked project list, evidence, attribution, and approved total', {
  skip: !existsSync(new URL('../dist/', import.meta.url)) && 'No build yet',
}, () => {
  const root = new URL('../dist/', import.meta.url);
  const projects = read('projects');
  const source = read('opensource');
  const home = readFileSync(new URL('index.html', root), 'utf8');
  const base = new URL(home.match(/<link rel="canonical" href="([^"]+)"/)[1]);
  const sitemap = readFileSync(new URL('sitemap.xml', root), 'utf8');
  const expectedIds = projects.map((project) => project.id);
  assert.deepEqual([...home.matchAll(/<li[^>]*data-island="([^"]+)"/g)].map((match) => match[1]), expectedIds);
  assert.deepEqual(readdirSync(new URL('projects/', root)).sort(), [...expectedIds].sort());
  const journal = JSON.parse(readFileSync(new URL('../src/data/daily-business.json', import.meta.url), 'utf8'));
  const indexedPaths = ['', 'work-with-me/', 'background/', 'working-on/', 'art/', 'eve/', 'rowan/', 'daily-business/', ...journal.slice().sort((a, b) => b.day - a.day).map((entry) => `daily-business/day-${entry.day}/`), ...expectedIds.map((id) => `projects/${id}/`)];
  const unindexedPaths = ['meet-eve/', 'now/'];
  const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(locations, indexedPaths.map((path) => new URL(path, base).href));
  for (const path of unindexedPaths) {
    assert.ok(existsSync(new URL(`${path}index.html`, root)), `${path} must be built`);
    assert.ok(!locations.includes(new URL(path, base).href), `${path} must stay out of the sitemap`);
    const html = readFileSync(new URL(`${path}index.html`, root), 'utf8');
    assert.match(html, /<meta name="robots" content="noindex"\s*\/?>/);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex,/);
  }
  const eveHtml = readFileSync(new URL('eve/index.html', root), 'utf8');
  assert.ok(eveHtml.includes('Want your own Eve?'));
  assert.ok(eveHtml.includes('mailto:dan@dangilles.dev'));
  assert.match(eveHtml, /href="tel:\+18722594604"/);
  assert.ok(eveHtml.includes('+1 (872) 259-4604'));
  assert.ok(eveHtml.includes('How the workshop works'));
  assert.ok(eveHtml.includes('Sample handoffs, simplified.'));
  const roleRadios = [...eveHtml.matchAll(/<input\b[^>]*>/g)].map((match) => match[0]).filter((tag) => tag.includes('role-radio'));
  assert.equal(roleRadios.length, 13);
  for (const tag of roleRadios) {
    const id = tag.match(/\bid="role-([^"]+)"/)[1];
    assert.match(tag, new RegExp(`aria-controls="panel-${id}"`));
    assert.equal(tag.match(/aria-expanded="(true|false)"/)[1], id === 'captain' ? 'true' : 'false');
    assert.ok(eveHtml.includes(`id="panel-${id}"`), `missing panel-${id}`);
  }
  assert.equal(existsSync(new URL('workshop/index.html', root)), false);
  const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  for (const project of projects) {
    const html = readFileSync(new URL(`projects/${project.id}/index.html`, root), 'utf8');
    for (const claim of [project.verification, project.verificationNote, project.caseStudy.limitations]) {
      assert.ok(html.includes(escape(claim)), `${project.id} must retain its evidence and limits`);
    }
    assert.ok(html.includes(`data-status="${project.status}"`));
    if (project.status === 'pending-verification') assert.ok(html.includes('Verifying'));
    const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((match) => match[1]);
    if (project.demo) assert.ok(links.includes(escape(project.demo)));
    else assert.ok(!html.includes('View demo'), `${project.id} must hide a null demo`);
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    if (!project.github && !project.demo) {
      assert.ok(!main.includes('id="links-title"'), 'Do not render an empty Links section');
      assert.ok(!main.includes('class="project-links"'), 'Do not render empty project links');
    }
    for (const note of [project.notes, ...project.caseStudy.sourceNotes]) {
      assert.ok(!html.includes(escape(note)), 'Internal source notes must stay out of generated pages');
    }
  }
  const portLabel = 'credited port of an MIT-licensed project';
  assert.ok(readFileSync(new URL('projects/codex-video-vision/index.html', root), 'utf8').includes(portLabel));
  const videoIsland = home.match(/<li[^>]*data-island="codex-video-vision"[^>]*>[\s\S]*?<\/li>/);
  assert.ok(videoIsland, 'Homepage must include the codex-video-vision entry');
  assert.ok(videoIsland[0].includes(portLabel), 'Homepage codex-video-vision one-liner must keep the credited MIT-port label');
  const desktopShell = readFileSync(new URL('../src/components/DesktopShell.astro', import.meta.url), 'utf8');
  assert.ok(desktopShell.includes(`oneliner: 'Video tools for Codex. A credited port of an MIT-licensed project.'`), 'Desktop work list must keep the credited MIT-port label');
  const desktopScript = readdirSync(new URL('_astro/', root)).find((name) => name.startsWith('DesktopShell') && name.endsWith('.js'));
  assert.ok(desktopScript, 'Built desktop shell script must exist');
  assert.ok(readFileSync(new URL(`_astro/${desktopScript}`, root), 'utf8').includes(portLabel), 'Built desktop work list must keep the credited MIT-port label');
  function inspect(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const file = new URL(entry.name, folder);
      if (entry.isDirectory()) inspect(new URL(`${entry.name}/`, folder));
      else if (/\.(?:html|xml|json|webmanifest|svg|txt|js|css)$/i.test(entry.name)) {
        const content = readFileSync(file, 'utf8');
        assert.doesNotMatch(content, new RegExp(`\\b${source.count.value}\\b`), 'Do not render the internal PR total');
        assert.doesNotMatch(content, /\/Users\//, 'No local source paths');
        assert.doesNotMatch(content, /\[CLIENT:|needs Dan OK/i, 'No approval placeholders');
        for (const match of content.matchAll(/\b[\d,]+\+?\s+merged\s+(?:pull requests|PRs)\b/gi)) {
          assert.equal(match[0], source.count.label, 'Only the approved total label may appear');
        }
        if (content.includes(source.count.label)) {
          const totalLinks = [...content.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
            .filter(([, , label]) => label.includes(source.count.label));
          assert.equal(totalLinks.length, content.split(source.count.label).length - 1, 'Every total label must be a link');
          for (const [, href] of totalLinks) assert.equal(href, escape(source.mergedList), 'Total links must use the upstream search');
        }
      }
    }
  }
  inspect(root);
});

test('work with me is the consulting page, in the nav and sitemap, and a command', () => {
  const page = readFileSync(new URL('../src/pages/work-with-me.astro', import.meta.url), 'utf8');
  const consulting = readFileSync(new URL('../src/pages/consulting.astro', import.meta.url), 'utf8');
  const sitemap = readFileSync(new URL('../src/pages/sitemap.xml.ts', import.meta.url), 'utf8');
  const layout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  const palette = readFileSync(new URL('../src/components/CommandPalette.astro', import.meta.url), 'utf8');
  const nav = layout.slice(layout.indexOf('<nav'), layout.indexOf('</nav>'));

  assert.match(page, /<h1 id="work-title">Work with me<\/h1>/);
  assert.doesNotMatch(page, /robots="noindex"/);
  assert.match(nav, /work-with-me/);
  assert.doesNotMatch(layout.slice(layout.indexOf('<footer')), /work-with-me|consulting\/|hire\/|>Consulting<|>Hire</);
  assert.match(sitemap, /work-with-me/);
  assert.match(palette, /name: 'work'/);
  assert.match(palette, /setLastCommand\(':work'\)/);
  assert.match(palette, /work-with-me\//);
  assert.match(consulting, /work-with-me\//);
  assert.doesNotMatch(page, /\/hire\//);
  assert.match(page, /Client-side brief builder\. This page does not submit, store, or send what you enter\./);
  assert.match(page, /preventDefault/);
  assert.match(page, /AI workflow audit/);
  assert.match(page, /AI phone-line setup/);
  assert.match(page, /Agent team setup/);
  assert.match(page, /Fractional AI engineer/);
  assert.match(page, /Grok Bot assistant setup/);
  assert.match(page, /\$500 one-time/);
  assert.match(page, /\$150\/hr/);
  assert.match(page, /tel:\+18722594604/);
  assert.match(page, /\+1 \(872\) 259-4604/);
  assert.match(page, /Team size and context/);
  assert.match(page, /Tools already in use/);
  assert.match(page, /id="scope-timeline"/);
  assert.match(page, /id="copy-brief"/);
  assert.match(page, /mailto:dan@dangilles\.dev/);
  assert.doesNotMatch(page, /\baction\s*=/);
  assert.doesNotMatch(page, /fetch\s*\(|XMLHttpRequest|sendBeacon|new\s+WebSocket/);
  assert.doesNotMatch(page, /I reply personally, usually within two business days/);
  assert.equal(existsSync(new URL('../src/pages/hire.astro', import.meta.url)), false);

  const built = new URL('../dist/work-with-me/index.html', import.meta.url);
  if (!existsSync(built)) return;
  const html = readFileSync(built, 'utf8');
  assert.doesNotMatch(html, /<meta name="robots" content="noindex"/);
  assert.doesNotMatch(html, /<form\b[^>]*\baction\s*=/i);
  assert.match(html, /mailto:dan@dangilles\.dev/);
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]).join('\n');
  assert.doesNotMatch(scripts, /fetch\s*\(|XMLHttpRequest|sendBeacon|new\s+WebSocket/);
  const builtSitemap = readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
  assert.match(builtSitemap, /work-with-me/);
});

test('art page lists only sourced works with links back and stays out of the main nav', () => {
  const art = JSON.parse(readFileSync(new URL('../src/data/art.json', import.meta.url), 'utf8'));
  assert.ok(art.length > 0);
  for (const work of art) {
    assert.ok(['fractals', 'photography'].includes(work.section));
    assert.match(work.url, /^https:\/\/www\.(deviantart\.com\/iamthejabberwock|flickr\.com\/photos\/dangilles)\//);
    assert.ok(work.title.length > 0);
    assert.ok(work.sources.length > 0);
  }
  const photos = art.filter((w) => w.section === 'photography').length;
  assert.ok(photos >= 12 && photos <= 20, `photography count ${photos}`);
  const layout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  const nav = layout.slice(layout.indexOf('<nav'), layout.indexOf('</nav>'));
  assert.doesNotMatch(nav, /art\//);
  assert.match(layout.slice(layout.indexOf('<footer')), /art\//);
});

test('meet-eve stays an unlisted alias for the public Eve page', () => {
  const alias = readFileSync(new URL('../src/pages/meet-eve.astro', import.meta.url), 'utf8');
  const page = readFileSync(new URL('../src/components/EvePage.astro', import.meta.url), 'utf8');
  const layout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  const sitemap = readFileSync(new URL('../src/pages/sitemap.xml.ts', import.meta.url), 'utf8');
  const palette = readFileSync(new URL('../src/components/CommandPalette.astro', import.meta.url), 'utf8');
  const nav = layout.slice(layout.indexOf('<nav'), layout.indexOf('</nav>'));
  const footer = layout.slice(layout.indexOf('<footer'));
  assert.match(alias, /eve\//);
  assert.match(alias, /noindex/);
  assert.match(alias, /location\.replace/);
  assert.ok(page.includes('English or Chinese'));
  assert.ok(page.includes("Eve is my AI assistant. She answers my personal phone line so callers get a real response instead of voicemail. She tells every caller up front that she's an AI. She takes a name, a reason and a callback number, and can transfer a call to me when it's right. After every call I get an email with a summary and what I need to do."));
  assert.ok(page.includes('Example call, fictional caller'));
  assert.ok(page.includes("Hi, you've reached Dan's phone. I'm Eve, his AI assistant. How can I help?"));
  assert.ok(page.includes("Sure, it's [number]. We want to automate our invoice processing."));
  assert.ok(page.includes('What Eve will do'));
  assert.ok(page.includes("What Eve won't do"));
  assert.ok(page.includes('People Dan trusts get more help than strangers, and strangers get a polite message-taker.'));
  assert.ok(page.includes('Want your own Eve?'));
  assert.ok(page.includes('mailto:dan@dangilles.dev'));
  assert.ok(page.includes('Ongoing work'));
  assert.ok(page.includes('What Eve runs right now.'));
  assert.ok(page.includes('+1 (872) 259-4604'));
  assert.match(page, /href="tel:\+18722594604"/);
  assert.ok(page.includes('work-with-me/#ai-phone-line'));
  assert.ok(page.includes('screens unwanted calls, takes messages, and sends structured call summaries.'));
  assert.ok(page.includes('Running a synthetic voice test suite for live call-handling flows, ticket creation, and status checks.'));
  assert.ok(page.includes('Eve in the browser'));
  assert.ok(page.includes('Reach Eve is live in the browser at <a href="https://dangilles-eve.fly.dev">https://dangilles-eve.fly.dev</a>. You can talk or type to Eve, leave me a message, and invited AI agents can connect over A2A. I approve every reply before it goes out. This is still early work in progress.'));
  assert.ok(page.includes('Open Reach Eve'));
  assert.doesNotMatch(page, /isn't publicly available yet|not publicly available yet|coming soon/i);
  assert.ok(page.includes('with strict human-in-the-loop approval gates before any public merge, send, payment, or delete.'));
  assert.ok(page.includes('Summarizing incoming bills, renewals, and saved reading into short digests. She never replies or sends anything unasked.'));
  assert.doesNotMatch(page, /passport|social security|diagnos|immigrat|home address/i);
  assert.deepEqual([...page.matchAll(/tel:\+\d+/g)].map((match) => match[0]), ['tel:+18722594604']);
  assert.equal([...page.matchAll(/\+1 \(\d{3}\) \d{3}-\d{4}/g)].length, 1);
  assert.ok(page.includes('How the workshop works'));
  assert.ok(page.includes('WorkshopDiagram'));
  assert.match(nav, /eve\//);
  assert.match(nav, /daily-business\//);
  assert.doesNotMatch(nav, /meet-eve|workshop/i);
  assert.doesNotMatch(footer, /meet-eve|workshop/i);
  assert.doesNotMatch(sitemap, /meet-eve|workshop/);
  assert.doesNotMatch(palette, /workshop\//);
  assert.equal(existsSync(new URL('../src/pages/workshop.astro', import.meta.url)), false);
  assert.match(palette, /name:\s*'eve'/);
  assert.match(palette, /setLastCommand\(':eve'\)/);
  assert.match(palette, /\$\{base\}eve\//);
  assert.doesNotMatch(palette, /meet-eve\//);
});

test('workshop diagram is embedded on meet-eve and is not its own page', () => {
  const diagram = readFileSync(new URL('../src/components/WorkshopDiagram.astro', import.meta.url), 'utf8');
  const box = readFileSync(new URL('../src/components/WorkshopBox.astro', import.meta.url), 'utf8');
  const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  assert.equal(existsSync(new URL('../src/pages/workshop.astro', import.meta.url)), false);
  assert.doesNotMatch(home, /workshop/i);
  assert.ok(diagram.includes('Sample handoffs, simplified.'));
  assert.ok(diagram.includes("The doer owns the work end to end. Reviewers send verdicts to the owner, never straight to Captain. One report per piece of work. Nothing is sent, paid or posted without Captain's own yes."));
  for (const label of [
    'Captain (the owner)',
    'Chief of Staff',
    'Connector (ops and routing)',
    'Builder (Coding)',
    'Tester',
    'Integrations',
    'Career',
    'Work',
    'Travel',
    'Finances',
    'Social',
    'Websites',
    'Health',
  ]) {
    assert.ok(diagram.includes(label), `missing role ${label}`);
  }
  assert.doesNotMatch(diagram, /immigration|\$\d|\/Users\/|passport|social security|home address/i);
  assert.match(box, /aria-controls=\{`panel-\$\{id\}`\}/);
  assert.match(box, /aria-expanded=\{checked \? 'true' : 'false'\}/);
  assert.match(diagram, /id=\{`panel-\$\{role\.id\}`\}/);
  assert.match(diagram, /setAttribute\('aria-expanded', radio === selected \? 'true' : 'false'\)/);
});

test('consulting and offers redirect to /work-with-me/', () => {
  const consulting = readFileSync(new URL('../src/pages/consulting.astro', import.meta.url), 'utf8');
  const offers = readFileSync(new URL('../src/pages/offers.astro', import.meta.url), 'utf8');
  const sitemap = readFileSync(new URL('../src/pages/sitemap.xml.ts', import.meta.url), 'utf8');
  assert.match(consulting, /work-with-me/);
  assert.match(consulting, /noindex/);
  assert.doesNotMatch(offers, /Layout/);
  assert.match(offers, /work-with-me\//);
  assert.match(offers, /http-equiv="refresh"/);
  assert.match(offers, /noindex/);
  assert.match(offers, /location\.replace\(fallback \+ location\.hash\)/);
  assert.match(consulting, /hashMap/);
  assert.match(consulting, /Object\.hasOwn\(hashMap, raw\)/);
  assert.match(consulting, /ai-workflow-audit/);
  assert.match(consulting, /location\.hash/);
  assert.doesNotMatch(sitemap, /\$\{base\}consulting\//);
  assert.doesNotMatch(sitemap, /offers\//);
  assert.match(sitemap, /work-with-me/);
  function walk(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const file = new URL(entry.name, folder);
      if (entry.isDirectory()) walk(new URL(`${entry.name}/`, folder));
      else if (/\.(?:astro|ts|mjs|css)$/i.test(entry.name)) {
        assert.doesNotMatch(readFileSync(file, 'utf8'), /offers\//, `${entry.name} must not link to /offers/`);
      }
    }
  }
  walk(new URL('../src/', import.meta.url));
});

test('cache breakdown is inline on the background page and is not a separate route', () => {
  assert.equal(existsSync(new URL('../src/pages/caching.astro', import.meta.url)), false);
  const page = readFileSync(new URL('../src/pages/background.astro', import.meta.url), 'utf8');
  const breakdown = readFileSync(new URL('../src/components/CacheBreakdown.astro', import.meta.url), 'utf8');
  const sitemap = readFileSync(new URL('../src/pages/sitemap.xml.ts', import.meta.url), 'utf8');
  const palette = readFileSync(new URL('../src/components/CommandPalette.astro', import.meta.url), 'utf8');
  const layout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  const nav = layout.slice(layout.indexOf('<nav'), layout.indexOf('</nav>'));
  const field = readFileSync(new URL('../src/components/Field.astro', import.meta.url), 'utf8');
  assert.match(field, /81\.8%/);
  assert.match(field, /93\.1%/);
  assert.match(field, /About 51% lower effective input cost/);
  assert.match(page, /<CacheBreakdown/);
  assert.doesNotMatch(page, /\/caching\//);
  assert.match(breakdown, /<details/);
  assert.match(breakdown, /Numbers in this breakdown are illustrative\./);
  assert.match(breakdown, /byte-identical/);
  assert.match(breakdown, /<figcaption/);
  assert.match(breakdown, /<label for="cache-hit-rate">Cache hit rate<\/label>/);
  assert.match(breakdown, /min="0"/);
  assert.match(breakdown, /max="100"/);
  assert.match(breakdown, /step="10"/);
  assert.match(breakdown, /aria-live="polite"/);
  assert.doesNotMatch(breakdown, /81\.8|93\.1|\b51\b/);
  assert.doesNotMatch(sitemap, /caching\//);
  assert.match(sitemap, /\$\{base\}working-on\//);
  assert.doesNotMatch(palette, /caching\//);
  assert.doesNotMatch(nav, /caching\//);
  const built = new URL('../dist/background/index.html', import.meta.url);
  if (existsSync(built)) {
    const html = readFileSync(built, 'utf8');
    const cost = illustrativeCacheCost(50);
    assert.ok(html.includes('Numbers in this breakdown are illustrative.'));
    assert.ok(html.includes('<details'));
    assert.ok(html.includes('step="10"'));
    for (const line of [cost.readout.assumption, cost.readout.hitRate, cost.readout.cached, cost.readout.fullPrice, cost.readout.relative]) {
      assert.ok(html.includes(line), `Background page keeps the static readout: ${line}`);
    }
    assert.equal(html.includes('/caching/'), false);
    assert.equal(existsSync(new URL('../dist/caching/index.html', import.meta.url)), false);
  }
});

test('tested results stay in the source and are not published', () => {
  const tested = read('tested');
  assert.equal(tested.pageTitle, undefined);
  assert.equal(tested.title, 'Last verified builds');
  assert.equal(tested.oneLiner, 'Every change to this site is built and checked by an independent tester before it ships. Here is what was checked on the most recent reviews.');
  assert.equal(tested.scope, 'Results are for the exact commit shown, from a clean local build and a headless Chrome run. They do not say the live site is passing right now.');
  assert.equal(tested.pullRequestBase, 'https://github.com/Audacity88/audacity88.github.io/pull/');
  assert.equal(tested.limitsHeading, 'What this section is not');
  assert.deepEqual(tested.limits, [
    'It is not a live monitor.',
    "'Tested' means built, run through the automated tests, and clicked through in a headless browser at phone and desktop widths. It does not mean audited for security.",
    'Wording and design are reviewed separately.',
  ]);
  assert.deepEqual(tested.reviews, [
    {
      pr: 25,
      title: 'Section menu and consulting heading',
      date: '2026-11-18',
      commit: 'b3f1038',
      verdict: 'PASS',
      pagesBuilt: 14,
      linksChecked: 552,
      testsPassed: 19,
      testsTotal: 19,
      widthsChecked: [375, 1280],
      note: 'The menu is a real button with correct expanded state and six working links. Known gaps reported at the time: Home and End keys are not supported in the menu, and Space does not activate an item.',
    },
    {
      pr: '23+24',
      title: 'Homepage rewrite and consulting offers',
      date: '2026-11-18',
      commit: '250df80 + 3908e9d',
      verdict: 'PASS',
      pagesBuilt: 14,
      linksChecked: 552,
      testsPassed: 14,
      testsTotal: 14,
      widthsChecked: [360, 375, 760, 1280],
      note: 'Honest note: PR 23 on its own had 1 failing test after the build (12 of 13) because an old test counted each project twice. PR 24 fixes it, so the two went in together and the combined result is 14 of 14.',
    },
  ]);
  assert.equal(existsSync(new URL('../src/pages/tested.astro', import.meta.url)), false);
  // Its "every change is independently tested" claim does not hold for current work, so no page renders it.
  const root = new URL('../dist/', import.meta.url);
  if (!existsSync(root)) return;
  for (const entry of readdirSync(root, { recursive: true })) {
    if (!String(entry).endsWith('.html')) continue;
    const html = readFileSync(new URL(String(entry), root), 'utf8');
    assert.doesNotMatch(html, /independent tester|Last verified builds/i, String(entry));
  }
});

test('desktop mode keeps the locked eight projects, including Tono4', () => {
  const shell = readFileSync(new URL('../src/components/DesktopShell.astro', import.meta.url), 'utf8');
  const locked = ['eyrie', 'swift-ship', 'witness-lexington', 'model-picker', 'codex-video-vision', 'codex-skills', 'chatgenius', 'tono4'];
  assert.deepEqual([...shell.matchAll(/<DesktopWindow id="project-([^"]+)"/g)].map((match) => match[1]), locked);
  assert.match(shell, /const projectIds = \['project-eyrie', 'project-swift-ship', 'project-witness-lexington', 'project-model-picker', 'project-codex-video-vision', 'project-codex-skills', 'project-chatgenius', 'project-tono4'\]/);
  const workList = shell.slice(shell.indexOf('const projects = ['), shell.indexOf('let html = \'\';'));
  assert.deepEqual([...workList.matchAll(/id: 'project-([^']+)'/g)].map((match) => match[1]), locked);
  assert.match(shell, /Learn Chinese vocabulary through the camera\./);
  assert.match(shell, /Simulator build not verified\. No device screenshots available\./);
  assert.match(shell, /https:\/\/github\.com\/Audacity88\/Tono4/);
  assert.match(shell, /Video tools for Codex\. A credited port of an MIT-licensed project\./);
  const pickerWindow = shell.slice(shell.indexOf('id="project-model-picker"'), shell.indexOf('id="project-codex-video-vision"'));
  assert.doesNotMatch(pickerWindow, /https?:\/\//);
  const tonoWindow = shell.slice(shell.indexOf('id="project-tono4"'), shell.indexOf('const shell = document.getElementById'));
  assert.match(tonoWindow, /https:\/\/github\.com\/Audacity88\/Tono4/);
  assert.doesNotMatch(tonoWindow, /<iframe|demo url|\.png|\.webp/i);
});

test('hire page is removed and resume lives on background', () => {
  assert.equal(existsSync(new URL('../src/pages/hire.astro', import.meta.url)), false);
  const sitemap = readFileSync(new URL('../src/pages/sitemap.xml.ts', import.meta.url), 'utf8');
  const resume = readFileSync(new URL('../src/pages/resume.astro', import.meta.url), 'utf8');
  const background = readFileSync(new URL('../src/pages/background.astro', import.meta.url), 'utf8');
  const layout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  const palette = readFileSync(new URL('../src/components/CommandPalette.astro', import.meta.url), 'utf8');
  const property = readFileSync(new URL('../src/pages/property.astro', import.meta.url), 'utf8');
  const working = readFileSync(new URL('../src/pages/working-on.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(sitemap, /\$\{base\}hire\//);
  assert.doesNotMatch(sitemap, /\$\{base\}resume\//);
  assert.doesNotMatch(sitemap, /\$\{base\}property\//);
  assert.match(resume, /background\/#resume/);
  assert.match(background, /id="resume"|ResumeSection/);
  assert.match(background, /PrStack/);
  assert.doesNotMatch(layout, /href=\{`\$\{base\}resume\/`\}/);
  assert.doesNotMatch(layout, /href=\{`\$\{base\}hire\/`\}/);
  assert.doesNotMatch(palette, /name: 'hire'/);
  assert.match(palette, /background\/#resume/);
  assert.match(property, /working-on\/#property/);
  assert.match(working, /id="property"/);
  assert.match(working, /200 residential communities/);
  assert.match(working, /Helping teams put AI agents to work/);
  assert.match(working, /Open to AI engineering roles/);
  assert.match(sitemap, /\$\{base\}working-on\//);
  assert.doesNotMatch(sitemap, /\$\{base\}now\//);
  const now = readFileSync(new URL('../src/pages/now.astro', import.meta.url), 'utf8');
  assert.match(now, /working-on\//);
  assert.match(now, /noindex/);
});

test('desktop toggle and :desktop open Universe', () => {
  const toggle = readFileSync(new URL('../src/components/DesktopToggle.astro', import.meta.url), 'utf8');
  const palette = readFileSync(new URL('../src/components/CommandPalette.astro', import.meta.url), 'utf8');
  const universe = readFileSync(new URL('../src/data/universe.ts', import.meta.url), 'utf8');
  assert.match(toggle, /universe\//);
  assert.match(toggle, /aria-label="Desktop, open Universe"/);
  assert.doesNotMatch(toggle, /portfolioDesktop/);
  assert.match(palette, /name: 'desktop'/);
  assert.match(palette, /\$\{base\}universe\//);
  assert.doesNotMatch(universe, /path: '#open-source'/);
  assert.doesNotMatch(universe, /path: '#how-i-work'/);
  assert.match(universe, /background\/#open-source/);
  assert.match(universe, /background\/#resume/);
  assert.doesNotMatch(universe, /path: 'meet-eve\/'/);
});
