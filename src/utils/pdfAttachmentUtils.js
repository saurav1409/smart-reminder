import { formatLocalDate } from './dateUtils.js';

export const MAX_WORK_PDF_BYTES = 25 * 1024 * 1024; // 25 MB safety cap per PDF
export const MAX_TASK_ATTACHMENTS = 50;

export const ATTACHMENT_KINDS = {
  INITIATING: 'initiating',
  PROGRESS: 'progress',
};

export function formatPdfFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function safePdfFileName(base) {
  const cleaned = String(base || '')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 120);
  const name = cleaned || 'Work_Document';
  return name.toLowerCase().endsWith('.pdf') ? name : `${name}.pdf`;
}

export function hasPdfHeader(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength < 5) return false;
  const head = new TextDecoder('ascii').decode(bytes.slice(0, 1024));
  return head.includes('%PDF-');
}

export function validatePdfFileMeta(file) {
  if (!file) throw new Error('No file provided.');
  if (!file.size || file.size === 0) {
    throw new Error(`"${file.name || 'File'}" is empty (0 bytes).`);
  }
  if (file.size > MAX_WORK_PDF_BYTES) {
    throw new Error(
      `"${file.name || 'File'}" is ${formatPdfFileSize(file.size)}, which exceeds the 25 MB single-file limit.`
    );
  }
  const lower = String(file.name || '').toLowerCase();
  const isPdfMime = file.type === 'application/pdf' || lower.endsWith('.pdf');
  if (!isPdfMime) {
    throw new Error(`"${file.name || 'File'}" is not a PDF file. Only PDF documents are supported.`);
  }
}

export async function inspectWorkPdfFile(file) {
  validatePdfFileMeta(file);
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (!hasPdfHeader(bytes)) {
    throw new Error(`"${file.name}" does not appear to be a valid PDF file.`);
  }
  return {
    bytes,
    sizeBytes: bytes.byteLength,
    fileName: file.name || 'document.pdf',
  };
}

export function buildTaskAttachmentRecord({
  id,
  kind = ATTACHMENT_KINDS.PROGRESS,
  label = '',
  fileName,
  driveFileId,
  driveFolderId = '',
  driveWebViewLink = '',
  sizeBytes = 0,
  date,
  uploadedAt,
}) {
  const cleanFileName = String(fileName || '').trim().slice(0, 300);
  const cleanDriveId = String(driveFileId || '').trim().slice(0, 200);
  if (!cleanFileName) throw new Error('Attachment fileName is required.');
  if (!cleanDriveId) throw new Error('Attachment driveFileId is required.');

  const resolvedKind =
    kind === ATTACHMENT_KINDS.INITIATING ? ATTACHMENT_KINDS.INITIATING : ATTACHMENT_KINDS.PROGRESS;
  const resolvedUploadedAt = Number.isFinite(uploadedAt) ? uploadedAt : Date.now();
  const resolvedDate =
    typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())
      ? date.trim()
      : formatLocalDate(new Date(resolvedUploadedAt));
  const cleanLabel = String(label || '').trim().replace(/\s+/g, ' ').slice(0, 200);
  const cleanLink = String(driveWebViewLink || '').trim().slice(0, 500);
  const safeLink =
    cleanLink && /^https:\/\//i.test(cleanLink)
      ? cleanLink
      : `https://drive.google.com/file/d/${encodeURIComponent(cleanDriveId)}/view`;

  return {
    id:
      String(id || '').trim() ||
      `${resolvedUploadedAt}_${Math.random().toString(36).slice(2, 8)}`,
    kind: resolvedKind,
    label: cleanLabel,
    fileName: cleanFileName,
    driveFileId: cleanDriveId,
    driveFolderId: String(driveFolderId || '').trim().slice(0, 200),
    driveWebViewLink: safeLink,
    sizeBytes: Number.isFinite(Number(sizeBytes)) && Number(sizeBytes) >= 0 ? Number(sizeBytes) : 0,
    date: resolvedDate,
    uploadedAt: resolvedUploadedAt,
  };
}

export function normalizeTaskAttachments(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const driveFileId = String(item.driveFileId || '').trim();
    const fileName = String(item.fileName || '').trim();
    if (!driveFileId || !fileName) continue;
    const id = String(item.id || driveFileId).trim();
    if (seen.has(id)) continue;
    seen.add(id);

    const kind =
      item.kind === ATTACHMENT_KINDS.INITIATING
        ? ATTACHMENT_KINDS.INITIATING
        : ATTACHMENT_KINDS.PROGRESS;
    const uploadedAt = Number.isFinite(Number(item.uploadedAt)) ? Number(item.uploadedAt) : 0;
    const date =
      typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date.trim())
        ? item.date.trim()
        : uploadedAt > 0
          ? formatLocalDate(new Date(uploadedAt))
          : '';
    const rawLink = String(item.driveWebViewLink || '').trim();
    const driveWebViewLink =
      rawLink && /^https:\/\//i.test(rawLink)
        ? rawLink
        : `https://drive.google.com/file/d/${encodeURIComponent(driveFileId)}/view`;

    out.push({
      id,
      kind,
      label: String(item.label || '').trim(),
      fileName,
      driveFileId,
      driveFolderId: String(item.driveFolderId || '').trim(),
      driveWebViewLink,
      sizeBytes: Number.isFinite(Number(item.sizeBytes)) && Number(item.sizeBytes) >= 0 ? Number(item.sizeBytes) : 0,
      date,
      uploadedAt,
    });
  }

  return out.sort((a, b) => {
    if (a.kind !== b.kind) {
      return a.kind === ATTACHMENT_KINDS.INITIATING ? -1 : 1;
    }
    return a.uploadedAt - b.uploadedAt;
  });
}

export function partitionTaskAttachments(attachments) {
  const list = normalizeTaskAttachments(attachments);
  return {
    initiating: list.filter((a) => a.kind === ATTACHMENT_KINDS.INITIATING),
    progress: list.filter((a) => a.kind === ATTACHMENT_KINDS.PROGRESS),
  };
}

export function triggerPdfDownload(bytes, filename) {
  const safeName = safePdfFileName(filename);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function openPdfBytesInNewTab(bytes, fallbackFilename = 'Work_Document.pdf') {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  if (!win) {
    triggerPdfDownload(bytes, fallbackFilename);
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
