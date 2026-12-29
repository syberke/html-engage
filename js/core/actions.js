import { saveData } from '../data/storage.js';
import { state } from './state.js';

function logAction(message) {
  const data = state.data;
  data.logs.unshift(message);
  data.noteTimes ??= {};
  data.noteTimes[data.logs.length] = Date.now();
  state.refresh();
  state.notify(message);
  saveData();
}

export { logAction };
