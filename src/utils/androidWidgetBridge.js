import { Capacitor, registerPlugin } from '@capacitor/core';

const DayboardWidget = registerPlugin('DayboardWidget');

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
