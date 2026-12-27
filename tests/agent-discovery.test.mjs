import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { discoveryOutputs, lockedProjectIds, publicProjects, renderLlmsTxt } from '../src/lib/agent-discovery.mjs';

const phone = /(?:\+1[\s.-]*)?\(?872\)?[\s.-]*259[\s.-]*4604|tel:/i;

test('agent discovery files use the locked public project list', () => {
  const projects = publicProjects();
  assert.deepEqual(projects.map((project) => project.id), lockedProjectIds);
  const files = discoveryOutputs('https://example.com', '/');
  const llms = files['llms.txt'];
  assert.match(llms, /^# Dan Gilles$/m);
  assert.match(llms, /^> /m);
  assert.match(llms, /^Base URL: https:\/\/example.com\/$/m);
  for (const project of projects) {
    assert.match(llms, new RegExp(`\\[${project.title}\\]\\(https://example.com/projects/${project.id}/index\\.md\\)`));
    assert.ok(files[`projects/${project.id}/index.md`].includes(project.oneLiner));
    assert.ok(files[`projects/${project.id}/index.md`].includes(project.caseStudy.limitations));
    if (project.github) assert.ok(files[`projects/${project.id}/index.md`].includes(project.github));
    else assert.doesNotMatch(files[`projects/${project.id}/index.md`], /github\.com/i);
    if (project.demo) assert.ok(files[`projects/${project.id}/index.md`].includes(project.demo));
    else assert.doesNotMatch(files[`projects/${project.id}/index.md`], /^Demo:/m);
  }
  const picker = files['projects/model-picker/index.md'];
  assert.doesNotMatch(picker, /github\.com|Repository:|Demo:/i);
  assert.equal(Object.keys(files).filter((name) => name.startsWith('projects/')).length, 8);
  for (const [name, content] of Object.entries(files)) {
    assert.doesNotMatch(content, phone, name);
    assert.doesNotMatch(content, /meet-eve|work-with-me|offers\.md|\/Users\//i, name);
    assert.doesNotMatch(content, /\b753\b/, name);
    assert.doesNotMatch(content, /\[CLIENT:|needs Dan OK/i, name);
  }
  const subpath = renderLlmsTxt('https://example.com', '/portfolio/');
  assert.match(subpath, /https:\/\/example.com\/portfolio\/projects\/eyrie\/index\.md/);
});

test('built agent discovery output stays public, linked, and crawlable', {
  skip: !existsSync(new URL('../dist/', import.meta.url)) && 'No build yet',
}, () => {
  const root = new URL('../dist/', import.meta.url);
  const home = readFileSync(new URL('index.html', root), 'utf8');
  const base = new URL(home.match(/<link rel="canonical" href="([^"]+)"/)[1]);
  const llms = readFileSync(new URL('llms.txt', root), 'utf8');
  const robots = readFileSync(new URL('robots.txt', root), 'utf8');
  assert.match(home, /<link rel="describedby" href="[^"]+llms\.txt"/);
  assert.match(home, /<link rel="alternate" type="text\/markdown" href="[^"]+index\.md"/);
  assert.match(home, /application\/ld\+json/);
  assert.match(robots, /llms\.txt/);
  assert.deepEqual(readdirSync(new URL('projects/', root)).sort(), [...lockedProjectIds].sort());
  for (const id of lockedProjectIds) {
    const html = readFileSync(new URL(`projects/${id}/index.html`, root), 'utf8');
    assert.match(html, new RegExp(`<link rel="alternate" type="text/markdown" href="[^"]+projects/${id}/index\\.md"`));
    assert.ok(existsSync(new URL(`projects/${id}/index.md`, root)));
    assert.ok(llms.includes(new URL(`projects/${id}/index.md`, base).href));
  }
  for (const path of ['meet-eve/index.html', 'work-with-me/index.html']) {
    const html = readFileSync(new URL(path, root), 'utf8');
    assert.doesNotMatch(html, /rel="describedby"/);
    assert.doesNotMatch(html, /type="text\/markdown"/);
  }
  assert.equal(existsSync(new URL('meet-eve.md', root)), false);
  assert.equal(existsSync(new URL('work-with-me.md', root)), false);
  function inspect(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const file = new URL(entry.name, folder);
      if (entry.isDirectory()) inspect(new URL(`${entry.name}/`, folder));
      else if (/\.(?:md|txt)$/i.test(entry.name)) {
        const content = readFileSync(file, 'utf8');
        assert.doesNotMatch(content, phone, file.pathname);
        assert.doesNotMatch(content, /\/Users\//, file.pathname);
      }
    }
  }
  inspect(root);
});
