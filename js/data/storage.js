import { createDemoData } from './demo.js';
import { mount } from '../app.js';
import { state, activeEvents } from '../core/state.js';

function saveData() {
  try {
    state.database?.transaction("preview", "readwrite")
      .objectStore("preview")
      .put({ ...state.data, password: undefined, accounts: [] }, "events");
  } catch (error) {
    console.warn("Could not save preview", error);
  }
}

// Reuse the original database so existing local events survive the refactor.
function start() {
  state.data = createDemoData();
  try {
    const request = indexedDB.open("ptc-vuexy-local-demo-01", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("preview");
    request.onerror = mount;
    request.onsuccess = () => {
      state.database = request.result;
      const read = state.database.transaction("preview").objectStore("preview").get("events");
      read.onerror = mount;
      read.onsuccess = () => {
        if (read.result) {
          const staffRole = state.data.roles.find(role => role.name === 'Staff');
          state.data = read.result;
          if (!state.data.roles.some(role => role.name === 'Staff')) state.data.roles.push(staffRole);
          state.eventId = activeEvents()[0]?.id || 0;
          state.userName = state.data.users[0].name;
        }
        mount();
      };
    };
  } catch {
    mount();
  }
}

export { saveData, start };
