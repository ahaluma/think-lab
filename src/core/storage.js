// Everything stays on this device. One key, one JSON object.
const KEY = 'thinklab.v1';

export function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') return { journal: [], records: [], expeditions: 0, ...raw };
  } catch (e) {
    /* broken or missing storage: start fresh */
  }
  return { journal: [], records: [], expeditions: 0 };
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}
