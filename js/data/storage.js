import {addSamples} from "./samples.js";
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
function mountPreview() {
  const data = state.data;
  const demo = data.events.find(e => e.name === 'Pertamina Grand Prix of Indonesia');
  if (demo?.booths.length && data.users[0]?.email === 'admin@ptc.demo' && !data.boothDemoInitialized) {
    if (!data.events.some(e => e.staff.some(p => p.role === 'Admin Booth'))) {
      demo.staff.push({ role:'Admin Booth', name:'Dimas Saputra', email:'booth@ptc.demo', scope:demo.booths[0].name });
    }
    data.boothDemoInitialized = true;
  }
  if(!data.sampleVersion){addSamples(data,createDemoData());saveData()}
  mount();
}

function start() {
  state.data = createDemoData();
  try {
    const request = indexedDB.open("ptc-vuexy-local-demo-01", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("preview");
    request.onerror = mountPreview;
    request.onsuccess = () => {
      state.database = request.result;
      const read = state.database.transaction("preview").objectStore("preview").get("events");
      read.onerror = mountPreview;
      read.onsuccess = () => {
        if (read.result) {
          const defaults = state.data.roles.filter(role=>['Staff','Admin Booth'].includes(role.name));
          state.data = read.result;
          for (const role of defaults) if (!state.data.roles.some(r=>r.name === role.name)) state.data.roles.push(role);
          state.eventId = activeEvents()[0]?.id || 0;
          state.userName = state.data.users[0].name;
        }
        mountPreview();
      };
    };
  } catch {
    mountPreview();
  }
}

export { saveData, start };
