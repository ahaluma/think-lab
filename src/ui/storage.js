// Everything stays on this device, under one key.
const KEY = 'yantra.v1';
const EMPTY = () => ({ solved: [], notebook: [], stats: {} });

export function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') return { ...EMPTY(), ...raw };
  } catch (e) {
    /* broken or missing storage: start fresh */
  }
  return EMPTY();
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}
