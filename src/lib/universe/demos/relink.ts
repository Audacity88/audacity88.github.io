// Report, dry run, back up, apply, restore: the order codex-skills uses for risky repairs.
import { button, field, h, status, type Demo } from './kit';

interface Task { id: string; title: string; cwd: string; note: string }
const OLD = '~/code/atlas';
const FOLDERS = ['~/work/atlas', '~/code/lantern'];
const SAMPLE: Task[] = [
  { id: 'task-01', title: 'Fix the login test', cwd: OLD, note: 'Started in ~/code/atlas' },
  { id: 'task-02', title: 'Write release notes', cwd: OLD, note: 'Ready to resume' },
  { id: 'task-03', title: 'Tidy the lantern docs', cwd: '~/code/lantern', note: 'Compare with ~/code/atlas' },
  { id: 'task-04', title: 'Upgrade the parser', cwd: `${OLD}/tools`, note: 'Waiting on review' },
];

const demo: Demo = (root, { sounds }) => {
  let tasks = structuredClone(SAMPLE), backup: Task[] | undefined, preview = false, reported = false;
  const picked = new Set<string>();
  const table = h('ul', { class: 'records' });
  const said = status('Atlas moved to ~/work/atlas, and three tasks still point at the old folder.');
  const target = h('input', { type: 'text', value: '~/work/atlas', spellcheck: false, autocomplete: 'off', oninput: () => { preview = false; render(); } });
  const broken = (task: Task) => !FOLDERS.some((f) => task.cwd === f || task.cwd.startsWith(`${f}/`));
  const moved = (task: Task) => target.value.trim().replace(/\/+$/, '') + task.cwd.slice(OLD.length);

  const report = button('1. Report', () => {
    reported = true; preview = false;
    picked.clear();
    tasks.filter(broken).forEach((t) => picked.add(t.id));
    said.textContent = picked.size ? `${picked.size} tasks point at a folder that is gone. Nothing has changed.` : 'Every task points at a real folder.';
    sounds.tick(); render();
  });
  const dry = button('2. Dry run', () => {
    if (!FOLDERS.includes(target.value.trim().replace(/\/+$/, ''))) { said.textContent = `There is no folder at ${target.value.trim() || '(empty)'}. The sample has ${FOLDERS.join(' and ')}.`; sounds.tick(); return; }
    preview = true;
    said.textContent = `${picked.size} working ${picked.size === 1 ? 'folder' : 'folders'} would change. Notes that mention the old path stay as written.`;
    sounds.select(1); render();
  });
  const apply = button('3. Back up and apply', () => {
    backup = structuredClone(tasks);
    tasks = tasks.map((t) => (picked.has(t.id) ? { ...t, cwd: moved(t) } : t));
    said.textContent = `Backed up ${backup.length} records, then changed ${picked.size}. ${tasks.filter(broken).length} still broken.`;
    preview = false; picked.clear(); reported = false;
    sounds.chime(); render();
  }, 'primary');
  const restore = button('Restore the backup', () => { tasks = backup!; backup = undefined; preview = false; reported = false; picked.clear(); said.textContent = 'Restored. The records are exactly as they were.'; sounds.tick(); render(); });

  function render() {
    table.replaceChildren(...tasks.map((task) => {
      const bad = broken(task);
      const change = preview && picked.has(task.id);
      return h('li', { class: bad ? 'bad' : 'good' },
        h('label', {}, h('input', { type: 'checkbox', checked: picked.has(task.id), disabled: !reported || !bad, 'aria-label': `Repair ${task.title}`, onchange: (e: Event) => { if ((e.target as HTMLInputElement).checked) picked.add(task.id); else picked.delete(task.id); preview = false; render(); } }), h('b', {}, task.title)),
        h('code', {}, 'folder: ', change ? h('del', {}, task.cwd) : task.cwd, change ? h('ins', {}, ` ${moved(task)}`) : ''),
        h('code', {}, `note: ${task.note}`),
        h('em', {}, bad ? 'Folder is missing' : 'Folder found'));
    }));
    dry.disabled = !reported || !picked.size;
    apply.disabled = !preview || !picked.size;
    restore.hidden = !backup;
  }
  root.replaceChildren(h('div', { class: 'demo-row' }, report, dry, apply, restore), said, field('New folder', target), table);
  render();
};
export default demo;
