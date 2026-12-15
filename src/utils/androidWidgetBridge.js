import { Capacitor, registerPlugin } from '@capacitor/core';

const DayboardWidget = registerPlugin('DayboardWidget');

let webWakeLockSentinel = null;
const wakeLockHolders = new Set();

export function isAndroidWidgetAvailable() {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export async function pushWidgetSnapshot(snapshot) {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.updateSnapshot({
      payload: JSON.stringify(snapshot),
    });
    return true;
  } catch (err) {
    console.warn('Android widget snapshot sync failed:', err);
    return false;
  }
}

export async function clearAndroidWidgetSnapshot() {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.clearSnapshot();
    return true;
  } catch (err) {
    console.warn('Android widget clear failed:', err);
    return false;
  }
}

export async function consumeAndroidWidgetActions({ includeCompletions = true } = {}) {
  if (!isAndroidWidgetAvailable()) {
    return { pendingCompletions: [], launchAction: null };
  }
  try {
    const res = await DayboardWidget.consumePendingActions({
      includeCompletions: Boolean(includeCompletions),
    });
    return {
      pendingCompletions: Array.isArray(res?.pendingCompletions) ? res.pendingCompletions : [],
      launchAction: res?.launchAction || null,
    };
  } catch (err) {
    console.warn('Android widget pending actions read failed:', err);
    return { pendingCompletions: [], launchAction: null };
  }
}

export function subscribeToAndroidWidgetEvents(onEvent) {
  if (!isAndroidWidgetAvailable() || typeof onEvent !== 'function') {
    return () => {};
  }

  let removed = false;
  let handle = null;

  DayboardWidget.addListener('widgetEvent', (payload) => {
    if (!removed) onEvent(payload);
  })
    .then((listenerHandle) => {
      if (removed) {
        listenerHandle.remove();
      } else {
        handle = listenerHandle;
      }
    })
    .catch((err) => {
      console.warn('Android widget listener registration failed:', err);
    });

  return () => {
    removed = true;
    if (handle) {
      handle.remove().catch(() => {});
    }
  };
}

export function subscribeToAndroidBackButton(onBack) {
  if (!isAndroidWidgetAvailable() || typeof onBack !== 'function') {
    return () => {};
  }

  let removed = false;
  let handle = null;

  DayboardWidget.addListener('backPressed', (payload) => {
    if (!removed) onBack(payload);
  })
    .then((listenerHandle) => {
      if (removed) {
        listenerHandle.remove();
      } else {
        handle = listenerHandle;
      }
    })
    .catch((err) => {
      console.warn('Android back listener registration failed:', err);
    });

  return () => {
    removed = true;
    if (handle) {
      handle.remove().catch(() => {});
    }
  };
}

export async function exitAndroidApp() {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.exitApp();
    return true;
  } catch {
    return false;
  }
}

export async function syncAndroidSystemBars({ isDark = false, backgroundColor = '' } = {}) {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.setSystemBars({
      isDark: Boolean(isDark),
      backgroundColor: String(backgroundColor || ''),
    });
    return true;
  } catch {
    return false;
  }
}

async function applyKeepScreenAwakeState() {
  const shouldKeepAwake = wakeLockHolders.size > 0;
  if (isAndroidWidgetAvailable()) {
    try {
      await DayboardWidget.setKeepScreenOn({ enabled: shouldKeepAwake });
    } catch {
      // Ignore native wake lock errors
    }
    return;
  }

  if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
  try {
    if (shouldKeepAwake) {
      if (!webWakeLockSentinel || webWakeLockSentinel.released) {
        webWakeLockSentinel = await navigator.wakeLock.request('screen');
      }
    } else if (webWakeLockSentinel) {
      await webWakeLockSentinel.release();
      webWakeLockSentinel = null;
    }
  } catch {
    // Browser may deny wake lock when tab is hidden
  }
}

/**
 * Acquires or releases a named wake-lock holder (e.g. 'workout', 'focus') so
 * multiple timers can share keep-screen-awake cleanly without clobbering each other.
 */
export function setKeepScreenAwake(holderId, enabled) {
  if (!holderId) return;
  if (enabled) {
    wakeLockHolders.add(holderId);
  } else {
    wakeLockHolders.delete(holderId);
  }
  applyKeepScreenAwakeState();
}

export async function triggerHaptic(style = 'light') {
  if (isAndroidWidgetAvailable()) {
    try {
      await DayboardWidget.haptic({ style });
      return true;
    } catch {
      return false;
    }
  }
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      if (style === 'success') navigator.vibrate([12, 36, 18]);
      else if (style === 'medium') navigator.vibrate(16);
      else navigator.vibrate(8);
      return true;
    }
  } catch {
    // Ignore browser vibrate errors
  }
  return false;
}

export async function triggerNativeVibration(durationMs) {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.vibrate({ durationMs: Math.max(0, Math.round(Number(durationMs) || 0)) });
    return true;
  } catch (err) {
    console.warn('Android native vibration failed:', err);
    return false;
  }
}

export async function stopNativeVibration() {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.stopVibrate();
    return true;
  } catch {
    return false;
  }
}

export async function checkNativeNotificationPermission() {
  if (!isAndroidWidgetAvailable()) return 'unsupported';
  try {
    const res = await DayboardWidget.checkNotificationPermission();
    return res?.status || 'default';
  } catch {
    return 'default';
  }
}

export async function requestNativeNotificationPermission() {
  if (!isAndroidWidgetAvailable()) return 'unsupported';
  try {
    const res = await DayboardWidget.requestNotificationPermission();
    return res?.status || 'denied';
  } catch {
    return 'denied';
  }
}

export async function scheduleNativeNotification({
  id,
  title,
  body = '',
  triggerAtMs,
  channelId = 'dayboard_reminders',
  action = 'open',
  tab = '',
  taskId = '',
  vibrationMs = 0,
  soundEnabled = true,
}) {
  if (!isAndroidWidgetAvailable() || !id || !triggerAtMs) return false;
  try {
    await DayboardWidget.scheduleNotification({
      id: String(id),
      title: String(title || 'Dayboard'),
      body: String(body || ''),
      triggerAtMs: Math.round(Number(triggerAtMs)),
      channelId: String(channelId),
      action: String(action || 'open'),
      tab: String(tab || ''),
      taskId: String(taskId || ''),
      vibrationMs: Math.max(0, Math.round(Number(vibrationMs) || 0)),
      soundEnabled: Boolean(soundEnabled),
    });
    return true;
  } catch (err) {
    console.warn('Android scheduleNotification failed:', err);
    return false;
  }
}

export async function cancelNativeNotification(id) {
  if (!isAndroidWidgetAvailable() || !id) return false;
  try {
    await DayboardWidget.cancelNotification({ id: String(id) });
    return true;
  } catch {
    return false;
  }
}

export async function syncNativeNotifications(prefix, items) {
  if (!isAndroidWidgetAvailable() || !prefix) return false;
  try {
    await DayboardWidget.syncNotifications({
      prefix: String(prefix),
      itemsJson: JSON.stringify(Array.isArray(items) ? items : []),
    });
    return true;
  } catch (err) {
    console.warn('Android syncNotifications failed:', err);
    return false;
  }
}
