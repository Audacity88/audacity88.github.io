// Copy for the /universe/ tour. Facts repeat the consulting, Meet Eve, and home pages word for word;
// tests/universe.test.mjs fails if either side changes without the other.
import openSource from './opensource.json';

export interface TourLink { label: string; path?: string; url?: string }
export interface TourItem {
  id: string;
  /** Short name for chips and labels in the scene. */
  short: string;
  title: string;
  meta?: string;
  body: string[];
  points?: string[];
  note?: string;
  links?: TourLink[];
  /** Opens a playable demo from `demos`, optionally preset. */
  play?: { id: string; label: string; preset?: string };
}

export const packages: TourItem[] = [
  {
    id: 'audit',
    short: 'Audit',
    title: 'AI workflow audit',
    meta: 'Priced per project. Ask for a quote.',
    body: ['One working automation on a real task, using your own tools, before you decide anything larger.'],
    points: [
      'A written map of the tasks, the top three candidates, the tools and access required, and a rough running cost.',
      'That working automation, with a short note so your team can run it.',
      'A recommendation on whether to go ahead with an agent team setup.',
    ],
    note: 'One to two weeks.',
    links: [{ label: 'Full details', path: 'work-with-me/#ai-workflow-audit' }],
    play: { id: 'scope', label: 'Scope this package', preset: 'audit' },
  },
  {
    id: 'phone',
    short: 'Phone line',
    title: 'AI phone-line setup',
    meta: '$500 one-time',
    body: ['Setup and handover. Not a SaaS subscription.'],
    points: [
      'Answers calls on a dedicated number.',
      'Screens unwanted calls and sends call summaries.',
      'Instructions for changing its behavior.',
    ],
    note: 'Third-party phone, calling, hosting and AI usage costs are separate. Calendar booking and texting are subject to verified integration scope.',
    links: [{ label: 'Full details', path: 'work-with-me/#ai-phone-line' }],
    play: { id: 'scope', label: 'Scope this package', preset: 'phone' },
  },
  {
    id: 'agents',
    short: 'Agent team',
    title: 'Agent team setup',
    meta: 'Priced per project. Ask for a quote.',
    body: ['I set up named agents on the tools you already use, such as email, calendar, Slack, docs, and GitHub.'],
    points: [
      'Two to five working agents, each with written instructions and limits.',
      'Written steps for adding, changing, or turning an agent off.',
      'Two weeks of tuning after the agents are in daily use.',
    ],
    note: 'Three to six weeks. Your team pays its own model and tool costs.',
    links: [{ label: 'Full details', path: 'work-with-me/#agent-team-setup' }],
    play: { id: 'scope', label: 'Scope this package', preset: 'agents' },
  },
  {
    id: 'fractional',
    short: 'Fractional',
    title: 'Fractional AI engineer',
    meta: 'Monthly rate on request.',
    body: ['For a team that needs an AI engineer a few days a week, not a full-time hire.'],
    points: ['The work agreed for that month.', 'A weekly written update on what shipped and what is blocked.'],
    note: 'Monthly. A three-month minimum is suggested.',
    links: [{ label: 'Full details', path: 'work-with-me/#fractional-ai-engineer' }],
    play: { id: 'scope', label: 'Scope this package', preset: 'fractional' },
  },
  {
    id: 'grok',
    short: 'Grok Bot',
    title: 'Grok Bot assistant setup',
    meta: '~$300–600 · $150/hr',
    body: ['One session to set up a personal AI assistant with accounts, routines, and approvals.'],
    points: ['Presets to start, then customized to you.'],
    note: 'Remote is possible; in-person is probably ideal.',
    links: [{ label: 'Full details', path: 'work-with-me/#grok-bot-setup' }],
    play: { id: 'scope', label: 'Scope this package', preset: 'grok' },
  },
];

interface Role { id: string; short: string; name: string; job: string; alone: string; to: string[] }
const benches = ['builder', 'tester', 'integrations', 'career', 'work', 'travel', 'finances', 'social', 'websites', 'health'];

/** `to` draws the handoffs listed under "hands" in the workshop diagram on /eve/. */
export const roles: Role[] = [
  { id: 'captain', short: 'Captain', name: 'Captain (the owner)', job: 'Sets goals, gives the only yes for money, sends and public posts.', alone: "Does not send, pay, or post from a bench's request alone.", to: ['cos'] },
  { id: 'cos', short: 'Chief of Staff', name: 'Chief of Staff', job: "Takes Captain's asks, routes them to the right bench, keeps the rules.", alone: 'Never approves money, a message, or a public post.', to: ['captain', 'connector', ...benches] },
  { id: 'connector', short: 'Connector', name: 'Connector (ops and routing)', job: 'Keeps shared tools, boards and machines running; passes work between benches.', alone: 'Never decides the work is done.', to: benches },
  { id: 'builder', short: 'Builder', name: 'Builder (Coding)', job: 'Writes and ships code.', alone: 'Never calls the work done before Tester checks it.', to: ['tester', 'captain'] },
  { id: 'tester', short: 'Tester', name: 'Tester', job: 'Independently checks work before it counts as done.', alone: 'Never changes the work under review.', to: ['builder', 'cos'] },
  { id: 'integrations', short: 'Integrations', name: 'Integrations', job: 'Reads Slack, meeting notes and email, drafts replies, never sends.', alone: 'Never sends.', to: ['career', 'work', 'travel', 'captain'] },
  { id: 'career', short: 'Career', name: 'Career', job: 'Finds roles and tailors applications.', alone: "Never submits an application without Captain's yes.", to: ['captain'] },
  { id: 'work', short: 'Work', name: 'Work', job: 'Handles consulting leads and client prep.', alone: 'Never contacts a client or sends a reply on its own.', to: ['captain'] },
  { id: 'travel', short: 'Travel', name: 'Travel', job: 'Searches and books trips.', alone: "Never books or pays without Captain's yes.", to: ['captain'] },
  { id: 'finances', short: 'Finances', name: 'Finances', job: 'Tracks spending and savings.', alone: "Never pays, transfers, or moves money without Captain's yes.", to: ['captain'] },
  { id: 'social', short: 'Social', name: 'Social', job: 'Drafts posts and tracks replies.', alone: "Never posts publicly without Captain's yes.", to: ['captain'] },
  { id: 'websites', short: 'Websites', name: 'Websites', job: 'Builds and maintains the sites.', alone: 'Never publishes live location, private numbers, or family details.', to: ['captain'] },
  { id: 'health', short: 'Health', name: 'Health', job: 'Keeps daily fitness and recovery notes.', alone: "Never shares the notes, never books care, and never spends money without Captain's yes.", to: ['captain'] },
];

const roleItems: TourItem[] = roles.map((role) => ({
  id: role.id,
  short: role.short,
  title: role.name,
  body: [role.job],
  note: `Limit: ${role.alone.replace(/\.$/, '')}.`,
}));

/** A sample request, following the handoffs drawn on /eve/. It ends at the visitor's own yes or no. */
export const relay: { from: string; to: string; text: string }[] = [
  { from: 'captain', to: 'cos', text: 'Captain asks for a change to the site.' },
  { from: 'cos', to: 'builder', text: 'Chief of Staff routes it to the right bench.' },
  { from: 'builder', to: 'tester', text: 'Builder writes it and hands it over for review.' },
  { from: 'tester', to: 'builder', text: 'Tester finds a problem and sends it back.' },
  { from: 'builder', to: 'tester', text: 'Builder fixes it and resubmits.' },
  { from: 'tester', to: 'cos', text: 'It passes. The verdict goes to Chief of Staff, never straight to Captain.' },
  { from: 'cos', to: 'captain', text: 'Captain gets one report and an approval card. Nothing has gone out yet.' },
];

/** Where a request goes when the visitor sends it back from the approval gate. */
export const revision: { from: string; to: string; text: string }[] = [
  { from: 'captain', to: 'cos', text: 'You send it back. Nothing has gone out.' },
  { from: 'cos', to: 'builder', text: 'Chief of Staff routes your note to the same bench.' },
  { from: 'builder', to: 'tester', text: 'Builder makes the change and resubmits.' },
  { from: 'tester', to: 'cos', text: 'Tester checks it again, and it passes.' },
  { from: 'cos', to: 'captain', text: 'A new report and approval card come back to you.' },
];

export const relayNames: Record<string, string> = Object.fromEntries(roles.map((role) => [role.id, role.short]));

export const eve: TourItem = {
  id: 'eve',
  short: 'Eve',
  title: 'Eve, the AI who answers my phone',
  body: ["She tells every caller up front that she's an AI. She takes a name, a reason and a callback number, and can transfer a call to me when it's right."],
  note: 'After every call I get an email with a summary and what I need to do.',
  links: [{ label: 'Meet Eve', path: 'eve/' }],
  play: { id: 'eve', label: 'Practice a call' },
};

export const cache = { before: 81.8, after: 93.1 };
export const cacheItem: TourItem = {
  id: 'cache',
  short: 'Prompt cache',
  title: `${cache.before}% → ${cache.after}%`,
  meta: 'Prompt-cache hit rate',
  body: ['Controlled A/B on the same 30 prompts. About 51% lower effective input cost.'],
  note: 'Each ring fills to its measured hit rate: before inside, after outside.',
  links: [{ label: 'How caching works', path: 'background/#open-source' }],
  play: { id: 'cache', label: 'Try to break the cache' },
};
const pullItems: TourItem[] = openSource.pullRequests.map((pr) => ({
  id: `pr-${pr.number}`,
  short: `#${pr.number}`,
  title: pr.title,
  meta: `${pr.area} · Merged ${pr.mergedAt}`,
  // The first sentence states the problem; the pull request has the rest.
  body: pr.summary ? [pr.summary.split('. ')[0].replace(/\.$/, '') + '.'] : [],
  links: [{ label: `Pull request #${pr.number}`, url: pr.url }],
  play: pr.number === 11725 ? { id: 'steering', label: 'Interrupt an agent' } : undefined,
}));

// tested.json stays unpublished: the live site does not render those review results.
export const reviewTests: Record<string, number> = {};

/** Playable demos. Each runs entirely in the visitor's browser: no network requests and no model calls. */
export interface Demo { id: string; title: string; about: string }
export const demos: Demo[] = [
  { id: 'scope', title: 'Scope a package', about: 'Uses the published packages and prices. Nothing is stored or sent until you email it.' },
  { id: 'eve', title: 'Practice a call with Eve', about: 'A scripted practice call in this page. No phone rings and nothing is saved.' },
  { id: 'cache', title: 'Try to break the cache', about: 'Compares the real text of each request below, character by character. Costs are illustrative, not measured.' },
  { id: 'steering', title: 'Interrupt an agent', about: 'A scripted agent run that shows the behavior before and after ZeroClaw pull request #11725.' },
  { id: 'eyrie', title: 'Eyrie: run the control room', about: 'A browser re-creation with scripted agents. Eyrie itself runs on your own machine.' },
  { id: 'swift-ship', title: 'swift-ship: work the support desk', about: 'A browser re-creation. Keyword rules stand in for the AI routing, and tickets stay in this page.' },
  { id: 'witness-lexington', title: 'Witness Lexington: weigh the evidence', about: 'A small exercise in the same spirit, using public 1775 testimony. It is not the game itself.' },
  { id: 'model-picker', title: 'Model Picker: narrow the field', about: 'Sorts public list prices and limits from OpenRouter, read December 23, 2026. It does not score quality.' },
  { id: 'codex-video-vision', title: 'Video Vision: find the cuts', about: 'Draws a 12-second clip, samples its frames, and measures them here. The plugin does this with ffmpeg.' },
  { id: 'codex-skills', title: 'Codex Skills: repair moved folders', about: 'Follows the thread-workspace-relink approach on sample records in this page. Your files are not touched.' },
  { id: 'chatgenius', title: 'ChatGenius: ask the history', about: 'A browser re-creation. The assistant quotes matching messages instead of calling a model.' },
  { id: 'tono4', title: 'Tono4: collect words', about: 'A browser re-creation with hand-labeled objects. The app itself uses the phone camera.' },
];
const projectItem = (id: string, short: string, title: string, body: string, label: string): TourItem => ({
  id, short, title, body: [body], play: { id, label }, links: [{ label: 'Project details', path: `projects/${id}/` }],
});
const arcadeItems: TourItem[] = [
  projectItem('eyrie', 'Eyrie', 'Eyrie', 'A local control room for AI agents. Start and stop a small team, then give it work.', 'Run the control room'),
  projectItem('swift-ship', 'swift-ship', 'swift-ship', 'Shipping support. Send a request as a customer, then answer it as staff.', 'Work the support desk'),
  projectItem('witness-lexington', 'Lexington', 'Witness Lexington', 'Who fired first on April 19, 1775? Read four witnesses and decide what they can prove.', 'Weigh the evidence'),
  projectItem('model-picker', 'Model Picker', 'Model Picker', 'Matches a model to a task. Say what you need and see which ones are left, and why.', 'Narrow the field'),
  projectItem('codex-video-vision', 'Video Vision', 'Codex Video Vision', 'Lets a coding agent look at video. Sample a clip and find where it cuts.', 'Find the cuts'),
  projectItem('codex-skills', 'Codex Skills', 'Codex Skills', 'Repair tools that report first and back up before they change anything.', 'Repair moved folders'),
  projectItem('chatgenius', 'ChatGenius', 'ChatGenius', 'Team chat with threads, search, and an assistant that answers from message history.', 'Ask the history'),
  projectItem('tono4', 'Tono4', 'Tono4', 'Learn Chinese words from the objects around you, then take the quiz.', 'Collect words'),
];

export interface Chapter { id: string; name: string; kicker: string; title: string; lead: string; hint?: string; items: TourItem[] }
export const chapters: Chapter[] = [
  { id: 'launch', name: 'Launch', kicker: 'Dan Gilles // Universe', title: 'I set up AI agents your team can trust.', lead: 'From an ambiguous brief to a working pilot.', items: [] },
  { id: 'consulting', name: 'Consulting', kicker: 'Consulting core', title: 'Where I can help.', lead: 'Five packages in orbit. Pick one.', items: packages },
  { id: 'workshop', name: 'Workshop & Eve', kicker: 'The workshop', title: 'How the workshop works.', lead: "Thirteen roles, plus Eve. Nothing is sent, paid or posted without Captain's own yes.", items: [...roleItems, eve] },
  { id: 'open-source', name: 'Open source', kicker: 'Open source & caching', title: 'Making agents more reliable.', lead: 'At ZeroClaw, I own code across runtime, tools, gateway, configuration, memory, and cost.', items: [cacheItem, ...pullItems] },
  {
    id: 'builds',
    name: 'Verified builds',
    kicker: 'Verified builds',
    title: 'Built, then checked.',
    lead: 'Coding agents write much of the code. I specify the problem, review every change, test it live, and decide what ships.',
    items: [
      { id: 'how', short: 'How I work', title: 'How I work', body: ['Coding agents write much of my code. I specify the problem, review every change, test it live, and decide what ships.'], links: [{ label: 'Workflow and results', path: 'background/#resume' }] },
    ],
  },
  { id: 'arcade', name: 'Playable projects', kicker: 'Playable projects', title: 'Go on, press something.', lead: 'Eight projects, each with a small version to use here.', items: arcadeItems },
  { id: 'cards', name: 'Card pack', kicker: 'Take a card', title: 'One pack, four cards.', lead: 'Drag across the foil to tear it, or press the button.', items: [] },
];

export interface Card { id: string; world: string; title: string; line: string; facts: string[]; link: TourLink; total?: boolean }
export const cards: Card[] = [
  { id: 'consulting', world: 'consulting', title: 'Consulting', line: 'Where I can help.', facts: ['AI workflow audit', 'AI phone line, $500 one-time', 'Agent team setup', 'Fractional AI engineer', 'Grok Bot assistant setup'], link: { label: 'See packages', path: 'work-with-me/' } },
  { id: 'agents', world: 'workshop', title: 'Agent systems', line: 'Written limits. A person says yes.', facts: ['Thirteen workshop roles', 'Independent testing', 'Eve on the phone line'], link: { label: 'Meet Eve', path: 'eve/' } },
  { id: 'open-source', world: 'open-source', title: 'Open source', line: 'ZeroClaw code owner.', facts: ['Prompt-cache hit rate 81.8% to 93.1%', 'About 51% lower effective input cost'], total: true, link: { label: 'See the work', path: 'background/#open-source' } },
  { id: 'contact', world: 'launch', title: 'Contact', line: 'Have a problem worth working on?', facts: ['dan@dangilles.dev', 'dangilles.dev'], link: { label: 'Work with me', path: 'work-with-me/' } },
];
