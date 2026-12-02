const STORAGE_KEY = 'flip-flop-v0-state';
const initial = { saved: [], liked: [], notes: {}, view: 'home', filter: 'all' };
let state = load();
const listeners = new Set();
function load() {
  try { return { ...initial, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; }
  catch { return { ...initial }; }
}
function commit(patch) {
  state = { ...state, ...patch };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  listeners.forEach((listener) => listener(state));
}
export const getState = () => state;
export const subscribe = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
export const toggleSaved = (id) => commit({ saved: state.saved.includes(id) ? state.saved.filter((item) => item !== id) : [...state.saved, id] });
export const toggleLiked = (id) => commit({ liked: state.liked.includes(id) ? state.liked.filter((item) => item !== id) : [...state.liked, id] });
export const saveNote = (id, value) => commit({ notes: { ...state.notes, [id]: value } });
export const setView = (view) => commit({ view });
export const setFilter = (filter) => commit({ filter });
