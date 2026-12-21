// Pure helpers for Projects (long-term ideas): one `projects` doc per project and one
// `project_items` doc per idea, checklist line or link.

export const PROJECT_EMOJIS = ['🏠', '🛋️', '✈️', '💡', '📚', '🎁', '💼', '🌱', '🚗', '🎨'];
export const DEFAULT_PROJECT_EMOJI = '💡';

export const MAX_PROJECT_NAME = 120;
export const MAX_PROJECT_DESCRIPTION = 1000;
export const MAX_ITEM_TEXT = 2000;
export const MAX_ITEM_URL = 2040;

const URL_RE = /(?:https?:\/\/|www\.)[^\s<>"']+/i;

/** "https://www.pinterest.com/x" -> "pinterest.com" */
export function getUrlHost(url) {
  try {
    const full = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    return new URL(full).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * Pulls the first web address out of typed or pasted text, so
 * "Cane pendant lamp https://shop.com/x" saves as text + link.
 */
export function splitTextAndUrl(raw) {
  const value = String(raw || '').trim();
  const match = value.match(URL_RE);
  if (!match) return { text: value, url: '' };
  const url = match[0].replace(/[.,;:!?)\]]+$/, '');
  // Not a usable link: leave the text exactly as typed.
  if (url.length > MAX_ITEM_URL || !getUrlHost(url)) return { text: value, url: '' };
  const before = value.slice(0, match.index);
  const after = value.slice(match.index + url.length);
  const text = `${before}${after}`.replace(/[ \t]{2,}/g, ' ').replace(/ +([.,;:!?])/g, '$1').trim();
  return { text: text || getUrlHost(url), url: /^www\./i.test(url) ? `https://${url}` : url };
}

/** One checklist item per line; bullets, numbering and checkboxes from a pasted list are dropped. */
export function parseChecklistLines(raw) {
  return String(raw || '')
    .split(/\r?\n/)
    .map((line) =>
      line
        .trim()
        .replace(/^(?:[-*•–]\s+|\d{1,3}[.)]\s+|[☐☑✓✔]\s*)/, '')
        .replace(/^\[[ xX]?\]\s*/, '')
        .trim()
    )
    .filter(Boolean);
}

/** Items of one project split by kind. Open checklist lines come first, in the order added. */
export function groupProjectItems(items = [], projectId) {
  const mine = items.filter((i) => i.projectId === projectId);
  const newestFirst = (a, b) => (b.createdAt || 0) - (a.createdAt || 0);
  return {
    ideas: mine.filter((i) => i.kind === 'idea').sort(newestFirst),
    checks: mine
      .filter((i) => i.kind === 'check')
      .sort(
        (a, b) =>
          Number(Boolean(a.done)) - Number(Boolean(b.done)) || (a.createdAt || 0) - (b.createdAt || 0)
      ),
    links: mine.filter((i) => i.kind === 'link').sort(newestFirst),
  };
}

export function getProjectStats(items = [], projectId) {
  const { ideas, checks, links } = groupProjectItems(items, projectId);
  const done = checks.filter((i) => i.done).length;
  return {
    ideas: ideas.length,
    checks: checks.length,
    done,
    links: links.length,
    percent: checks.length ? Math.round((done / checks.length) * 100) : 0,
  };
}

/** Projects by most recent activity (the project itself or anything inside it). */
export function sortProjects(projects = [], items = []) {
  const latest = new Map();
  items.forEach((i) => {
    const at = Math.max(Number(i.updatedAt) || 0, Number(i.createdAt) || 0);
    latest.set(i.projectId, Math.max(latest.get(i.projectId) || 0, at));
  });
  const activity = (p) =>
    Math.max(Number(p.updatedAt) || 0, Number(p.createdAt) || 0, latest.get(p.id) || 0);
  return [...projects].sort((a, b) => activity(b) - activity(a));
}
