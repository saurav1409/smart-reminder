import { useRef, useState } from 'react';
import {
  Cloud,
  CloudOff,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ATTACHMENT_KINDS,
  formatPdfFileSize,
  inspectWorkPdfFile,
  MAX_TASK_ATTACHMENTS,
  normalizeTaskAttachments,
} from '../utils/pdfAttachmentUtils';
import {
  canUseFirebaseGoogleForDrive,
  connectGoogleDrive,
  disconnectGoogleDrive,
  getActiveDriveSession,
  resolveGoogleDriveClientId,
} from '../utils/googleDrive';

export function TaskAttachmentList({
  attachments = [],
  onDownload,
  onDelete,
  downloadingId = null,
  deletingId = null,
  compact = false,
}) {
  const list = normalizeTaskAttachments(attachments);
  if (list.length === 0) return null;

  return (
    <div className={`flex flex-col gap-1.5 ${compact ? '' : 'mt-1'}`}>
      {list.map((att) => {
        const isInitiating = att.kind === ATTACHMENT_KINDS.INITIATING;
        const isDownloading = downloadingId === att.id;
        const isDeleting = deletingId === att.id;
        return (
          <div
            key={att.id}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-2 rounded-xl border border-line/80 bg-mist/55 px-2.5 py-1.5 text-xs"
          >
            <div className="min-w-0 flex-1 flex items-center gap-2">
              <FileText
                className={`w-3.5 h-3.5 flex-none ${
                  isInitiating ? 'text-violet' : 'text-amber-dark'
                }`}
                strokeWidth={2.1}
              />
              <span
                className={`flex-none rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${
                  isInitiating
                    ? 'bg-violet-soft/80 text-violet border-violet/25'
                    : 'bg-amber-soft/80 text-amber-dark border-amber/30'
                }`}
              >
                {isInitiating ? 'Initiating' : 'Progress'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate font-medium text-ink">
                  {att.label || att.fileName}
                </p>
                <p className="m-0 truncate font-mono text-[10px] text-ink-faint">
                  {att.label ? `${att.fileName} · ` : ''}
                  {att.date ? `${att.date} · ` : ''}
                  {formatPdfFileSize(att.sizeBytes)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 flex-none">
              {att.driveWebViewLink && (
                <a
                  href={att.driveWebViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-7 px-2 rounded-lg bg-paper border border-line text-ink-soft hover:text-violet hover:border-violet/40 text-[11px] font-semibold inline-flex items-center gap-1 transition"
                  title="Open in Google Drive"
                >
                  <ExternalLink className="w-3 h-3" strokeWidth={2.1} />
                  <span className="hidden sm:inline">View</span>
                </a>
              )}
              {onDownload && (
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => onDownload(att)}
                  className="h-7 px-2 rounded-lg bg-paper border border-line text-ink-soft hover:text-ink hover:border-ink/30 text-[11px] font-semibold inline-flex items-center gap-1 transition disabled:opacity-50"
                  title="Download PDF from Google Drive"
                >
                  {isDownloading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Download className="w-3 h-3" strokeWidth={2.1} />
                  )}
                  <span className="hidden sm:inline">Save</span>
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onDelete(att)}
                  className="h-7 w-7 rounded-lg bg-coral-soft/80 text-coral hover:bg-coral hover:text-white inline-flex items-center justify-center transition disabled:opacity-50"
                  title="Delete PDF from Google Drive & task"
                  aria-label={`Delete ${att.fileName}`}
                >
                  {isDeleting ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Trash2 className="w-3 h-3" strokeWidth={2.1} />
                  )}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function WorkPdfModalSection({
  existingAttachments = [],
  stagedPdfs = [],
  onAddStagedPdf,
  onRemoveStagedPdf,
  onDownloadExisting,
  onDeleteExisting,
  driveSettings = {},
  onSaveDriveClientId,
}) {
  const fileInputRef = useRef(null);
  const [kind, setKind] = useState(() =>
    existingAttachments.some((a) => a.kind === ATTACHMENT_KINDS.INITIATING) ||
    stagedPdfs.some((s) => s.kind === ATTACHMENT_KINDS.INITIATING)
      ? ATTACHMENT_KINDS.PROGRESS
      : ATTACHMENT_KINDS.INITIATING
  );
  const [label, setLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [inspecting, setInspecting] = useState(false);
  const [driveSession, setDriveSession] = useState(() => getActiveDriveSession());
  const [connecting, setConnecting] = useState(false);
  const [showClientIdConfig, setShowClientIdConfig] = useState(false);
  const [clientIdDraft, setClientIdDraft] = useState(() =>
    resolveGoogleDriveClientId(driveSettings)
  );
  const [downloadingId, setDownloadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const clientId = resolveGoogleDriveClientId(driveSettings);
  const canConnect = Boolean(clientId) || canUseFirebaseGoogleForDrive();
  const normalizedExisting = normalizeTaskAttachments(existingAttachments);
  const totalCount = normalizedExisting.length + stagedPdfs.length;

  const handleConnect = async () => {
    setErrorMsg('');
    setConnecting(true);
    try {
      const session = await connectGoogleDrive(clientId, 'select_account');
      setDriveSession(session);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not connect to Google Drive.');
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = () => {
    disconnectGoogleDrive();
    setDriveSession(null);
  };

  const handleSaveClientId = async () => {
    if (!onSaveDriveClientId) return;
    setErrorMsg('');
    try {
      await onSaveDriveClientId(clientIdDraft.trim());
      setShowClientIdConfig(false);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not save Google Drive Client ID.');
    }
  };

  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    setErrorMsg('');

    if (totalCount + files.length > MAX_TASK_ATTACHMENTS) {
      setErrorMsg(`Limit exceeded: a task can have at most ${MAX_TASK_ATTACHMENTS} PDFs.`);
      return;
    }

    setInspecting(true);
    try {
      for (const file of files) {
        const info = await inspectWorkPdfFile(file);
        onAddStagedPdf({
          uid: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          file,
          bytes: info.bytes,
          sizeBytes: info.sizeBytes,
          fileName: info.fileName,
          kind,
          label: label.trim(),
        });
      }
      setLabel('');
      if (kind === ATTACHMENT_KINDS.INITIATING) {
        setKind(ATTACHMENT_KINDS.PROGRESS);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Could not read PDF file.');
    } finally {
      setInspecting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownload = async (att) => {
    if (!onDownloadExisting) return;
    setErrorMsg('');
    setDownloadingId(att.id);
    try {
      await onDownloadExisting(att);
      setDriveSession(getActiveDriveSession());
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to download PDF.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async (att) => {
    if (!onDeleteExisting) return;
    setErrorMsg('');
    setDeletingId(att.id);
    try {
      await onDeleteExisting(att);
      setDriveSession(getActiveDriveSession());
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to delete PDF.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-amber/30 bg-amber-soft/20 p-3.5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-amber-dark" strokeWidth={2.2} />
          <span className="text-xs font-bold text-ink uppercase tracking-wider">
            Work PDFs (Google Drive)
          </span>
          {totalCount > 0 && (
            <span className="rounded-full bg-paper border border-line px-2 py-0.5 font-mono text-[10px] font-bold text-ink-soft">
              {totalCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {driveSession ? (
            <>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                <Cloud className="w-3 h-3" />
                <span className="max-w-[140px] truncate">{driveSession.email}</span>
              </span>
              <button
                type="button"
                onClick={handleDisconnect}
                className="text-[10.5px] font-semibold text-ink-faint hover:text-coral transition"
                title="Disconnect Google Drive session"
              >
                Disconnect
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={connecting}
              onClick={handleConnect}
              className="inline-flex items-center gap-1 rounded-full bg-paper border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-violet hover:border-violet/40 transition disabled:opacity-50"
            >
              {connecting ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <CloudOff className="w-3 h-3" />
              )}
              <span>Connect Drive</span>
            </button>
          )}
          {onSaveDriveClientId && (
            <button
              type="button"
              onClick={() => {
                setShowClientIdConfig((p) => {
                  const next = !p;
                  if (next) setClientIdDraft(resolveGoogleDriveClientId(driveSettings));
                  return next;
                });
              }}
              className="w-6 h-6 rounded-full bg-paper border border-line text-ink-faint hover:text-ink inline-flex items-center justify-center transition"
              title="Configure Google Drive OAuth Client ID"
              aria-label="Configure Google Drive OAuth Client ID"
            >
              <Settings className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {showClientIdConfig && (
        <div className="rounded-xl border border-line bg-paper p-2.5 flex flex-col gap-2 animate-fade-in">
          <label className="text-[11px] font-semibold text-ink-soft">
            Google Cloud OAuth Client ID (optional if signed in with Google)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={clientIdDraft}
              onChange={(e) => setClientIdDraft(e.target.value)}
              placeholder="1234567890-abc....apps.googleusercontent.com"
              className="min-w-0 flex-1 rounded-lg border border-line bg-mist/50 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-violet"
            />
            <button
              type="button"
              onClick={handleSaveClientId}
              className="h-8 px-3 rounded-lg bg-violet text-white text-xs font-semibold hover:brightness-105 transition"
            >
              Save
            </button>
          </div>
        </div>
      )}

      {!canConnect && !showClientIdConfig && (
        <p className="m-0 text-[11px] text-amber-dark">
          Sign in with Google or add an OAuth Client ID (⚙) to upload PDFs to your Google Drive.
        </p>
      )}

      {normalizedExisting.length > 0 && (
        <TaskAttachmentList
          attachments={normalizedExisting}
          onDownload={handleDownload}
          onDelete={onDeleteExisting ? handleDelete : undefined}
          downloadingId={downloadingId}
          deletingId={deletingId}
          compact
        />
      )}

      {stagedPdfs.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {stagedPdfs.map((item) => (
            <div
              key={item.uid}
              className="flex items-center justify-between gap-2 rounded-xl border border-violet/30 bg-violet-soft/35 px-2.5 py-1.5 text-xs"
            >
              <div className="min-w-0 flex-1 flex items-center gap-2">
                <Upload className="w-3.5 h-3.5 text-violet flex-none" />
                <span className="flex-none rounded-md bg-violet text-white px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                  {item.kind === ATTACHMENT_KINDS.INITIATING ? 'Initiating' : 'Progress'} · Queued
                </span>
                <span className="truncate font-medium text-ink">
                  {item.label ? `${item.label} (${item.fileName})` : item.fileName}
                </span>
                <span className="font-mono text-[10px] text-ink-faint flex-none">
                  {formatPdfFileSize(item.sizeBytes)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onRemoveStagedPdf(item.uid)}
                className="w-6 h-6 rounded-lg text-ink-faint hover:text-coral hover:bg-coral-soft flex items-center justify-center transition"
                aria-label={`Remove ${item.fileName}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          aria-label="PDF type"
          className="rounded-xl border border-line bg-paper px-2.5 py-2 text-xs font-semibold text-ink outline-none focus:border-violet"
        >
          <option value={ATTACHMENT_KINDS.INITIATING}>Initiating PDF</option>
          <option value={ATTACHMENT_KINDS.PROGRESS}>Progress PDF</option>
        </select>

        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={
            kind === ATTACHMENT_KINDS.INITIATING
              ? 'Label (e.g. Initiating Order / Memo)...'
              : 'Progress note (e.g. Reply sent)...'
          }
          className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-faint outline-none focus:border-violet"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          onChange={(e) => handleFilesSelected(e.target.files)}
          className="hidden"
        />
        <button
          type="button"
          disabled={inspecting}
          onClick={() => fileInputRef.current?.click()}
          className="h-9 px-3 rounded-xl bg-amber text-white font-semibold text-xs hover:brightness-105 transition active:scale-95 inline-flex items-center justify-center gap-1.5 flex-none disabled:opacity-50"
        >
          {inspecting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          )}
          <span>Attach PDF</span>
        </button>
      </div>

      {errorMsg && (
        <p className="m-0 text-[11px] font-medium text-coral" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
