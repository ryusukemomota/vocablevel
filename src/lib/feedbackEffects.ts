const KEY = 'vocablevel.feedbackEffects.v1';
export const VIBRATE_PATTERN = [200, 60, 200, 60, 300];

export function loadEffectsEnabled(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveEffectsEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

export function canVibrate(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export function vibrateWrong() {
  try {
    if (canVibrate()) navigator.vibrate(VIBRATE_PATTERN);
  } catch {
    /* ignore */
  }
}
