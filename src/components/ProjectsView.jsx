import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Check, Pencil, Plus } from 'lucide-react';
import { collection, deleteDoc, doc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { commitOperationsInChunks } from '../services/firestoreUtils';
import { formatLocalDate } from '../utils/dateUtils';
import {
  DEFAULT_PROJECT_EMOJI,
  MAX_ITEM_TEXT,
  MAX_ITEM_URL,
  MAX_PROJECT_DESCRIPTION,
  MAX_PROJECT_NAME,
  PROJECT_EMOJIS,
  getProjectStats,
  getUrlHost,
  groupProjectItems,
  parseChecklistLines,
  sortProjects,
  splitTextAndUrl,
} from '../utils/projectUtils';
import { normalizeUrl } from './LinksView';
import ModalShell from './ModalShell';

const inputClass =
  'bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-violet transition';
const primaryButton =
  'bg-violet text-white text-sm font-semibold rounded-xl px-4 py-2.5 hover:brightness-105 active:scale-95 transition disabled:opacity-45 disabled:pointer-events-none';
const cancelButton =
  'ml-auto px-4 py-2.5 bg-mist rounded-xl text-sm font-semibold text-ink active:scale-95 transition';
const deleteButton =
  'px-3 py-2.5 rounded-xl text-sm font-semibold text-coral hover:bg-coral-soft transition';
const cardClass =
  'board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const describeStats = (stats) =>
  [
    stats.ideas > 0 && plural(stats.ideas, 'idea'),
    stats.checks > 0 && `${stats.done} of ${stats.checks} checked`,
    stats.links > 0 && plural(stats.links, 'link'),
  ]
    .filter(Boolean)
    .join(' · ') || 'Nothing saved yet';

function ProgressBar({ percent, label }) {
  return (
    <span
      className="block h-1.5 rounded-full bg-mist overflow-hidden"
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span
        className="block h-full rounded-full bg-green transition-all duration-300"
        style={{ width: `${percent}%` }}
      />
    </span>
  );
}

function ProjectForm({ project, onSave, onClose, onDelete }) {
  const [name, setName] = useState(project?.name || '');
  const [emoji, setEmoji] = useState(project?.emoji || PROJECT_EMOJIS[0]);
  const [description, setDescription] = useState(project?.description || '');
  const emojis = PROJECT_EMOJIS.includes(emoji) ? PROJECT_EMOJIS : [emoji, ...PROJECT_EMOJIS];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onSave({ name: name.trim(), emoji, description: description.trim() });
      }}
      className="flex flex-col gap-4"
    >
      <h3 className="font-display font-bold text-lg text-ink m-0">{project ? 'Edit project' : 'New project'}</h3>
      <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
        Name
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={MAX_PROJECT_NAME}
          placeholder="e.g. Our new flat"
          className={`${inputClass} font-normal`}
          autoFocus
          required
        />
      </label>
      <div role="group" aria-label="Project icon" className="flex flex-wrap gap-1.5">
        {emojis.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setEmoji(option)}
            aria-pressed={emoji === option}
            aria-label={`Icon ${option}`}
            className={`w-10 h-10 rounded-xl border text-lg transition active:scale-95 ${
              emoji === option ? 'border-violet bg-violet-soft' : 'border-line bg-mist/50 hover:bg-mist'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
        About (optional)
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={MAX_PROJECT_DESCRIPTION}
          rows={2}
          placeholder="Anything worth remembering, like the builder's number"
          className={`${inputClass} font-normal resize-y`}
        />
      </label>
      <div className="flex items-center gap-2.5">
        {onDelete && (
          <button type="button" onClick={onDelete} className={deleteButton}>
            Delete
          </button>
        )}
        <button type="button" onClick={onClose} className={cancelButton}>
          Cancel
        </button>
        <button type="submit" className={primaryButton} disabled={!name.trim()}>
          {project ? 'Save' : 'Create project'}
        </button>
      </div>
    </form>
  );
}

function ItemForm({ item, onSave, onClose, onDelete }) {
  const [text, setText] = useState(item.text || '');
  const [url, setUrl] = useState(item.url || '');
  const [kind, setKind] = useState(item.kind);
  const badUrl = url.trim() ? !normalizeUrl(url) : kind === 'link';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim() && !badUrl) onSave({ text: text.trim(), url: normalizeUrl(url), kind });
      }}
      className="flex flex-col gap-4"
    >
      <h3 className="font-display font-bold text-lg text-ink m-0">Edit</h3>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX_ITEM_TEXT}
        rows={4}
        aria-label="Text"
        className={`${inputClass} resize-y`}
        required
      />
      <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
        {kind === 'link' ? 'Link' : 'Link (optional)'}
        <input
          type="text"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          maxLength={MAX_ITEM_URL}
          placeholder="example.com"
          aria-invalid={badUrl}
          className={`${inputClass} font-normal`}
        />
        {badUrl && <span className="font-normal text-coral">Enter a web address, like example.com</span>}
      </label>
      <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
        Keep under
        <select value={kind} onChange={(e) => setKind(e.target.value)} className={`${inputClass} font-normal`}>
          <option value="idea">Ideas</option>
          <option value="check">Checklist</option>
          <option value="link">Links</option>
        </select>
      </label>
      <div className="flex items-center gap-2.5">
        <button type="button" onClick={onDelete} className={deleteButton}>
          Delete
        </button>
        <button type="button" onClick={onClose} className={cancelButton}>
          Cancel
        </button>
        <button type="submit" className={primaryButton} disabled={!text.trim() || badUrl}>
          Save
        </button>
      </div>
    </form>
  );
}

function LinkChip({ url }) {
  const href = normalizeUrl(url);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex max-w-full items-center gap-1 text-xs font-semibold text-violet hover:underline"
    >
      <span className="truncate">{getUrlHost(href) || 'Open link'}</span>
      <ArrowUpRight className="w-3.5 h-3.5 flex-none" aria-hidden="true" />
    </a>
  );
}

function EditButton({ onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Edit ${label}`}
      className="flex-none w-9 h-9 -my-1.5 -mr-1.5 rounded-xl flex items-center justify-center text-ink-faint hover:bg-mist hover:text-ink transition"
    >
      <Pencil className="w-3.5 h-3.5" />
    </button>
  );
}

function SectionHeading({ title, aside }) {
  return (
    <div className="flex items-baseline justify-between gap-2 mb-3">
      <h3 className="font-display font-bold text-base text-ink m-0">{title}</h3>
      {aside && <span className="text-xs text-ink-soft">{aside}</span>}
    </div>
  );
}

// Enter adds and Shift+Enter starts a new line; on phones Enter stays a new line.
const submitOnEnter = (e) => {
  if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
  if (window.matchMedia?.('(pointer: coarse)').matches) return;
  e.preventDefault();
  e.currentTarget.form?.requestSubmit();
};

function QuickAdd({ placeholder, label, onAdd, maxLength }) {
  const [value, setValue] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim()) return;
        onAdd(value);
        setValue('');
      }}
      className="flex items-start gap-2 mb-3"
    >
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={submitOnEnter}
        rows={Math.min(8, value.split('\n').length)}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-label={label}
        className={`${inputClass} min-w-0 flex-1 resize-none field-sizing-content max-h-56`}
      />
      <button type="submit" className={primaryButton} disabled={!value.trim()}>
        Add
      </button>
    </form>
  );
}

function AddLink({ onAdd }) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const badUrl = Boolean(url.trim()) && !normalizeUrl(url);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const href = normalizeUrl(url);
        if (!href) return;
        onAdd({ text: title.trim() || getUrlHost(href) || 'Link', url: href });
        setUrl('');
        setTitle('');
      }}
      className="mb-3"
    >
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          maxLength={MAX_ITEM_URL}
          placeholder="Paste a link"
          aria-label="Link address"
          aria-invalid={badUrl}
          className={`${inputClass} min-w-0 sm:flex-1`}
        />
        <div className="flex gap-2 sm:flex-1 min-w-0">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={300}
            placeholder="Title (optional)"
            aria-label="Link title"
            className={`${inputClass} min-w-0 flex-1`}
          />
          <button type="submit" className={primaryButton} disabled={!url.trim() || badUrl}>
            Add
          </button>
        </div>
      </div>
      {badUrl && <p className="mt-1.5 mb-0 text-xs text-coral">Enter a web address, like example.com</p>}
    </form>
  );
}

const Empty = ({ children }) => <p className="text-sm text-ink-soft py-2 m-0">{children}</p>;

export default function ProjectsView({
  user,
  projects = [],
  items = [],
  loaded = true,
  openProjectId = null,
  onOpenProject,
  showToast,
}) {
  const [projectForm, setProjectForm] = useState(null); // null = closed, {} = new, { project } = edit
  const [editingItem, setEditingItem] = useState(null);

  const project = projects.find((p) => p.id === openProjectId) || null;
  const sorted = useMemo(() => sortProjects(projects, items), [projects, items]);

  // Writes show up from the local cache straight away and sync when online, so nothing here
  // waits for the server.
  const run = (promise, message) =>
    promise.catch((err) => {
      console.error(message, err);
      showToast?.(message, { type: 'error' });
    });

  const saveProject = (values) => {
    const now = Date.now();
    const existing = projectForm?.project;
    if (existing) {
      run(updateDoc(doc(db, 'projects', existing.id), { ...values, updatedAt: now }), "Couldn't save the project.");
    } else {
      const ref = doc(collection(db, 'projects'));
      run(
        setDoc(ref, { ...values, userId: user.uid, createdAt: now, updatedAt: now }),
        "Couldn't create the project."
      );
      onOpenProject(ref.id);
    }
    setProjectForm(null);
  };

  const deleteProject = (target) => {
    const mine = items.filter((i) => i.projectId === target.id);
    const inside = mine.length ? ` and the ${plural(mine.length, 'item')} in it` : '';
    if (!window.confirm(`Delete "${target.name}"${inside}? This cannot be undone.`)) return;
    setProjectForm(null);
    onOpenProject(null);
    run(
      commitOperationsInChunks([
        ...mine.map((i) => (batch) => batch.delete(doc(db, 'project_items', i.id))),
        (batch) => batch.delete(doc(db, 'projects', target.id)),
      ]),
      "Couldn't delete the project."
    );
  };

  const addItems = (rows) => {
    const now = Date.now();
    run(
      commitOperationsInChunks(
        rows.map((row, index) => (batch) =>
          batch.set(doc(collection(db, 'project_items')), {
            ...row,
            text: row.text.slice(0, MAX_ITEM_TEXT),
            userId: user.uid,
            projectId: project.id,
            done: false,
            doneDate: '',
            createdAt: now + index,
            updatedAt: now + index,
          })
        )
      ),
      "Couldn't save that."
    );
  };

  const updateItem = (item, changes) =>
    run(
      updateDoc(doc(db, 'project_items', item.id), { ...changes, updatedAt: Date.now() }),
      "Couldn't save the change."
    );

  const toggleItem = (item) =>
    updateItem(item, { done: !item.done, doneDate: item.done ? '' : formatLocalDate(new Date()) });

  const saveItem = (values) => {
    // Something moved out of the checklist can't stay ticked.
    updateItem(editingItem, values.kind === 'check' ? values : { ...values, done: false, doneDate: '' });
    setEditingItem(null);
  };

  const deleteItem = (item) => {
    setEditingItem(null);
    const { id, ...data } = item;
    run(deleteDoc(doc(db, 'project_items', id)), "Couldn't delete that.");
    showToast?.('Deleted', { onUndo: () => setDoc(doc(db, 'project_items', id), data) });
  };

  const modals = (
    <>
      <ModalShell isOpen={Boolean(projectForm)} onClose={() => setProjectForm(null)} ariaLabel="Project details">
        {projectForm && (
          <ProjectForm
            project={projectForm.project}
            onSave={saveProject}
            onClose={() => setProjectForm(null)}
            onDelete={projectForm.project ? () => deleteProject(projectForm.project) : null}
          />
        )}
      </ModalShell>
      <ModalShell isOpen={Boolean(editingItem)} onClose={() => setEditingItem(null)} ariaLabel="Edit project item">
        {editingItem && (
          <ItemForm
            key={editingItem.id}
            item={editingItem}
            onSave={saveItem}
            onClose={() => setEditingItem(null)}
            onDelete={() => deleteItem(editingItem)}
          />
        )}
      </ModalShell>
    </>
  );

  if (!project) {
    return (
      <div className="w-full max-w-[840px] mx-auto">
        <div className={cardClass}>
          <div className="flex items-center justify-between gap-3 pb-5 mb-5 border-b border-line">
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-[22px] text-ink m-0">Projects</h2>
              <p className="text-sm text-ink-soft mt-0.5 mb-0">Ideas, checklists and links for long-term plans.</p>
            </div>
            <button
              type="button"
              onClick={() => setProjectForm({})}
              className={`${primaryButton} flex-none inline-flex items-center gap-1.5`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" /> New project
            </button>
          </div>

          {!loaded ? (
            <Empty>Loading projects...</Empty>
          ) : sorted.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-3xl m-0" aria-hidden="true">🏠</p>
              <p className="mt-3 mb-0 text-sm font-semibold text-ink">No projects yet</p>
              <p className="mt-1 mb-0 text-sm text-ink-soft">
                Start one for your flat, a trip, or anything you are planning.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none p-0 m-0">
              {sorted.map((p) => {
                const stats = getProjectStats(items, p.id);
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => onOpenProject(p.id)}
                      className="hover-lift w-full h-full text-left bg-paper border border-line rounded-2xl p-4 flex items-start gap-3 cursor-pointer hover:border-violet transition"
                    >
                      <span className="text-2xl leading-none mt-0.5" aria-hidden="true">
                        {p.emoji || DEFAULT_PROJECT_EMOJI}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-[15px] text-ink [overflow-wrap:anywhere]">
                          {p.name}
                        </span>
                        <span className="block text-xs text-ink-soft mt-1">{describeStats(stats)}</span>
                        {stats.checks > 0 && (
                          <span className="block mt-3">
                            <ProgressBar percent={stats.percent} label={`${p.name} checklist progress`} />
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {modals}
      </div>
    );
  }

  const { ideas, checks, links } = groupProjectItems(items, project.id);
  const stats = getProjectStats(items, project.id);

  return (
    <div className="w-full max-w-[840px] mx-auto">
      <div className={cardClass}>
        <button
          type="button"
          onClick={() => onOpenProject(null)}
          className="inline-flex items-center gap-1.5 -ml-2 mb-3 px-2 py-1.5 rounded-lg text-xs font-semibold text-ink-soft hover:bg-mist hover:text-ink transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> All projects
        </button>
        <div className="flex items-start gap-3 pb-5 mb-6 border-b border-line">
          <span className="text-3xl leading-none" aria-hidden="true">
            {project.emoji || DEFAULT_PROJECT_EMOJI}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display font-extrabold text-[22px] text-ink m-0 [overflow-wrap:anywhere]">
              {project.name}
            </h2>
            {project.description && (
              <p className="text-sm text-ink-soft mt-1 mb-0 whitespace-pre-line [overflow-wrap:anywhere]">
                {project.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setProjectForm({ project })}
            className="flex-none rounded-xl bg-mist border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft hover:text-ink transition"
          >
            Edit
          </button>
        </div>

        <div className="flex flex-col gap-9">
          <section aria-label="Ideas">
            <SectionHeading title="Ideas" aside={ideas.length > 0 ? ideas.length : null} />
            <QuickAdd
              label="Add an idea"
              placeholder="Write an idea or paste a link"
              maxLength={MAX_ITEM_TEXT}
              onAdd={(raw) => addItems([{ kind: 'idea', ...splitTextAndUrl(raw) }])}
            />
            {ideas.length === 0 ? (
              <Empty>No ideas saved yet.</Empty>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 list-none p-0 m-0">
                {ideas.map((item) => (
                  <li key={item.id} className="bg-mist/50 border border-line rounded-2xl p-3.5 flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="m-0 text-sm text-ink whitespace-pre-line [overflow-wrap:anywhere]">{item.text}</p>
                      <LinkChip url={item.url} />
                    </div>
                    <EditButton onClick={() => setEditingItem(item)} label={item.text} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-label="Checklist">
            <SectionHeading
              title="Checklist"
              aside={checks.length > 0 ? `${stats.done} of ${stats.checks} checked` : null}
            />
            <QuickAdd
              label="Add to checklist"
              placeholder="Add an item or paste a list"
              onAdd={(raw) => {
                const lines = parseChecklistLines(raw);
                if (lines.length) addItems(lines.map((line) => ({ kind: 'check', ...splitTextAndUrl(line) })));
              }}
            />
            {checks.length === 0 ? (
              <Empty>Nothing on the checklist yet.</Empty>
            ) : (
              <>
                <ProgressBar percent={stats.percent} label="Checklist progress" />
                <ul className="mt-1.5 divide-y divide-line list-none p-0 m-0">
                  {checks.map((item) => (
                    <li key={item.id} className="flex items-start gap-3 py-2.5">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={Boolean(item.done)}
                        aria-label={item.text}
                        onClick={() => toggleItem(item)}
                        className="group/check flex-none p-2 -m-2 cursor-pointer"
                      >
                        <span
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition ${
                            item.done
                              ? 'bg-green border-green text-white'
                              : 'border-ink-faint group-hover/check:border-violet'
                          }`}
                        >
                          {item.done && <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" />}
                        </span>
                      </button>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`m-0 text-sm whitespace-pre-line [overflow-wrap:anywhere] ${
                            item.done ? 'line-through text-ink-faint' : 'text-ink'
                          }`}
                        >
                          {item.text}
                        </p>
                        <LinkChip url={item.url} />
                      </div>
                      <EditButton onClick={() => setEditingItem(item)} label={item.text} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section aria-label="Links">
            <SectionHeading title="Links" aside={links.length > 0 ? links.length : null} />
            <AddLink onAdd={(row) => addItems([{ kind: 'link', ...row }])} />
            {links.length === 0 ? (
              <Empty>No links saved yet.</Empty>
            ) : (
              <ul className="divide-y divide-line list-none p-0 m-0">
                {links.map((item) => (
                  <li key={item.id} className="flex items-start gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="m-0 text-sm font-medium text-ink [overflow-wrap:anywhere]">{item.text}</p>
                      <LinkChip url={item.url} />
                    </div>
                    <EditButton onClick={() => setEditingItem(item)} label={item.text} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
      {modals}
    </div>
  );
}
