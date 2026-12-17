/**
 * Browser-only Google Drive API v3 client using Google Identity Services (GIS) OAuth 2.0
 * or Firebase Google Sign-In re-authentication with the least-privilege `drive.file` scope.
 * Keeps Firebase 100% free while storing Work task PDFs on your own Google Drive.
 */

import { GoogleAuthProvider, reauthenticateWithPopup } from 'firebase/auth';
import { auth } from '../firebase';

const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const SESSION_KEY = 'dayboard_gdrive_session_v1';
const CLIENT_ID_STORAGE_KEY = 'dayboard_gdrive_client_id_v1';
const ROOT_FOLDER_STORAGE_KEY = 'dayboard_gdrive_root_folder_id_v1';
const ROOT_FOLDER_NAME = 'Dayboard Work PDFs';

let cachedSession = null;
let gisLoadPromise = null;

function restoreSessionFromStorage() {
  if (cachedSession && cachedSession.expiresAt > Date.now() + 60_000) {
    return cachedSession;
  }
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.accessToken && parsed.expiresAt > Date.now() + 60_000) {
      cachedSession = parsed;
      return parsed;
    }
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
  cachedSession = null;
  return null;
}

function persistSession(session) {
  cachedSession = session;
  try {
    if (session) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function getActiveDriveSession() {
  return restoreSessionFromStorage();
}

export function getLocalGoogleDriveClientId() {
  try {
    return String(localStorage.getItem(CLIENT_ID_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function saveLocalGoogleDriveClientId(clientId) {
  const clean = String(clientId || '').trim();
  try {
    if (clean) {
      localStorage.setItem(CLIENT_ID_STORAGE_KEY, clean);
    } else {
      localStorage.removeItem(CLIENT_ID_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return clean;
}

export function resolveGoogleDriveClientId(settings) {
  const fromSettings = String(settings?.google_drive_client_id || '').trim();
  if (fromSettings) return fromSettings;
  const fromLocal = getLocalGoogleDriveClientId();
  if (fromLocal) return fromLocal;
  const fromEnv = String(import.meta.env.VITE_GOOGLE_DRIVE_CLIENT_ID || '').trim();
  return fromEnv;
}

export async function loadGisScript() {
  if (typeof window === 'undefined') {
    throw new Error('Google Drive integration requires a browser environment.');
  }
  if (window.google?.accounts?.oauth2) return;
  if (gisLoadPromise) return gisLoadPromise;

  gisLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SCRIPT_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Google Sign-In script. Check if accounts.google.com is accessible.')),
        { once: true }
      );
      return;
    }
    const script = document.createElement('script');
    script.src = GIS_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisLoadPromise = null;
      reject(
        new Error(
          'Could not load Google Identity Services (accounts.google.com). Please check your internet connection or firewall.'
        )
      );
    };
    document.head.appendChild(script);
  });

  return gisLoadPromise;
}

async function fetchDriveUser(accessToken) {
  try {
    const res = await fetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress,displayName)', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return { email: 'Connected Google Account', displayName: '' };
    const json = await res.json();
    return {
      email: json?.user?.emailAddress || 'Connected Google Account',
      displayName: json?.user?.displayName || '',
    };
  } catch {
    return { email: 'Connected Google Account', displayName: '' };
  }
}

export function canUseFirebaseGoogleForDrive() {
  const user = auth.currentUser;
  if (!user || user.isAnonymous) return false;
  return (user.providerData || []).some((p) => p.providerId === 'google.com');
}

export async function connectGoogleDriveViaFirebase() {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first before connecting Google Drive.');
  }
  const provider = new GoogleAuthProvider();
  provider.addScope(DRIVE_SCOPE);
  provider.setCustomParameters({ prompt: 'consent' });
  const result = await reauthenticateWithPopup(user, provider);
  const cred = GoogleAuthProvider.credentialFromResult(result);
  const accessToken = cred?.accessToken;
  if (!accessToken) {
    throw new Error(
      'Google Sign-In succeeded but did not return a Google Drive token. Please configure a Google Cloud OAuth Client ID.'
    );
  }
  const userInfo = await fetchDriveUser(accessToken);
  const session = {
    accessToken,
    expiresAt: Date.now() + 50 * 60 * 1000,
    email: userInfo.email || user.email || 'Connected Google Account',
    displayName: userInfo.displayName || user.displayName || '',
  };
  persistSession(session);
  return session;
}

export async function connectGoogleDrive(clientId, prompt = '') {
  const cleanId = String(clientId || '').trim();
  if (!cleanId) {
    if (canUseFirebaseGoogleForDrive()) {
      return connectGoogleDriveViaFirebase();
    }
    throw new Error(
      'Google Drive OAuth Client ID is not configured yet. Sign in with Google or add your OAuth Client ID in Drive settings.'
    );
  }

  await loadGisScript();
  const oauth2 = window.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new Error('Google OAuth client failed to initialize.');
  }

  const tokenResp = await new Promise((resolve, reject) => {
    const tokenClient = oauth2.initTokenClient({
      client_id: cleanId,
      scope: DRIVE_SCOPE,
      callback: (resp) => {
        if (resp.error) {
          reject(new Error(resp.error_description || resp.error || 'Google Drive authorization failed.'));
          return;
        }
        if (!resp.access_token) {
          reject(new Error('Google Drive did not return an access token.'));
          return;
        }
        resolve({
          access_token: resp.access_token,
          expires_in: Number(resp.expires_in) || 3500,
        });
      },
      error_callback: (err) => {
        reject(new Error(err?.message || 'Google Drive sign-in popup was closed or blocked by the browser.'));
      },
    });
    tokenClient.requestAccessToken({ prompt });
  });

  const user = await fetchDriveUser(tokenResp.access_token);
  const session = {
    accessToken: tokenResp.access_token,
    expiresAt: Date.now() + tokenResp.expires_in * 1000,
    email: user.email,
    displayName: user.displayName,
  };
  persistSession(session);
  return session;
}

export async function ensureDriveSession(clientId) {
  const existing = restoreSessionFromStorage();
  if (existing) return existing;
  return connectGoogleDrive(clientId, '');
}

export function disconnectGoogleDrive() {
  const existing = restoreSessionFromStorage();
  persistSession(null);
  if (existing?.accessToken && window.google?.accounts?.oauth2?.revoke) {
    try {
      window.google.accounts.oauth2.revoke(existing.accessToken);
    } catch {
      // ignore revoke errors
    }
  }
}

function escapeDriveQueryValue(val) {
  return String(val || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

async function driveJsonFetch(accessToken, url, init) {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.headers || {}),
    },
  });
  if (res.status === 401) {
    persistSession(null);
    throw new Error('Google Drive session expired. Please reconnect Google Drive and try again.');
  }
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Google Drive error (${res.status}): ${txt.slice(0, 200) || res.statusText}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

async function findFolderByName(accessToken, name, parentId) {
  const safeName = escapeDriveQueryValue(name);
  const clauses = [
    `mimeType = 'application/vnd.google-apps.folder'`,
    `name = '${safeName}'`,
    `trashed = false`,
  ];
  if (parentId) {
    clauses.push(`'${escapeDriveQueryValue(parentId)}' in parents`);
  }
  const q = encodeURIComponent(clauses.join(' and '));
  const data = await driveJsonFetch(
    accessToken,
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&pageSize=5`
  );
  return data?.files?.[0]?.id || null;
}

async function createFolder(accessToken, name, parentId) {
  const metadata = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId) {
    metadata.parents = [parentId];
  }
  const data = await driveJsonFetch(
    accessToken,
    'https://www.googleapis.com/drive/v3/files?fields=id,name',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metadata),
    }
  );
  if (!data?.id) throw new Error(`Failed to create Google Drive folder "${name}".`);
  return data.id;
}

async function verifyFolderExists(accessToken, folderId) {
  try {
    const data = await driveJsonFetch(
      accessToken,
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(folderId)}?fields=id,trashed`
    );
    return Boolean(data?.id && !data?.trashed);
  } catch {
    return false;
  }
}

function getLocalRootFolderId() {
  try {
    return String(localStorage.getItem(ROOT_FOLDER_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

function saveLocalRootFolderId(folderId) {
  const clean = String(folderId || '').trim();
  try {
    if (clean) {
      localStorage.setItem(ROOT_FOLDER_STORAGE_KEY, clean);
    } else {
      localStorage.removeItem(ROOT_FOLDER_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export async function ensureWorkTaskDriveFolder(accessToken, task, savedRootFolderId) {
  const candidateRootId = String(savedRootFolderId || '').trim() || getLocalRootFolderId();
  let rootFolderId = '';
  if (candidateRootId && (await verifyFolderExists(accessToken, candidateRootId))) {
    rootFolderId = candidateRootId;
  } else {
    rootFolderId =
      (await findFolderByName(accessToken, ROOT_FOLDER_NAME)) ||
      (await createFolder(accessToken, ROOT_FOLDER_NAME));
  }
  if (rootFolderId) {
    saveLocalRootFolderId(rootFolderId);
  }

  const rawTitle = String(task?.content || task?.title || 'Work Task')
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
  const shortId = String(task?.id || '').slice(0, 8);
  const folderName = shortId ? `${rawTitle || 'Work Task'} (${shortId})` : rawTitle || 'Work Task';

  const taskFolderId =
    (await findFolderByName(accessToken, folderName, rootFolderId)) ||
    (await createFolder(accessToken, folderName, rootFolderId));

  return { rootFolderId, taskFolderId };
}

export async function uploadPdfToDrive(accessToken, folderId, fileName, pdfBytes) {
  const metadata = {
    name: fileName,
    parents: [folderId],
    mimeType: 'application/pdf',
  };

  const boundary = `dayboard_pdf_boundary_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const metaPart = new TextEncoder().encode(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\nContent-Type: application/pdf\r\n\r\n`
  );
  const closePart = new TextEncoder().encode(`\r\n--${boundary}--`);

  const body = new Uint8Array(metaPart.byteLength + pdfBytes.byteLength + closePart.byteLength);
  body.set(metaPart, 0);
  body.set(pdfBytes, metaPart.byteLength);
  body.set(closePart, metaPart.byteLength + pdfBytes.byteLength);

  const data = await driveJsonFetch(
    accessToken,
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,size',
    {
      method: 'POST',
      headers: {
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  if (!data?.id) {
    throw new Error(`Google Drive upload failed for "${fileName}".`);
  }

  return {
    id: String(data.id),
    name: String(data.name || fileName),
    webViewLink: String(data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`),
    sizeBytes: Number(data.size) || pdfBytes.byteLength,
  };
}

export async function downloadPdfFromDrive(accessToken, fileId) {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (res.status === 401) {
    persistSession(null);
    throw new Error('Google Drive session expired. Please reconnect Google Drive and try again.');
  }
  if (res.status === 404) {
    throw new Error('This PDF was not found on Google Drive (it may have been deleted directly in Drive).');
  }
  if (!res.ok) {
    throw new Error(`Failed to download PDF from Google Drive (HTTP ${res.status}).`);
  }
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

export async function deletePdfFromDrive(accessToken, fileId) {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (res.status === 401) {
    persistSession(null);
    throw new Error('Google Drive session expired. Please reconnect Google Drive and try again.');
  }
  // Treat 404 as already removed so metadata cleanup always succeeds
  if (!res.ok && res.status !== 404 && res.status !== 204) {
    throw new Error(`Failed to delete PDF from Google Drive (HTTP ${res.status}).`);
  }
}
