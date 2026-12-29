import { PanelHeader } from './ui.js';
import { assignedEvents as activeEvents } from '../core/access.js';
import { state, currentEvent } from '../core/state.js';
import { localEO } from '../i18n/language.js';
import { menuItems } from '../core/menu.js';
import { navigate } from '../router.js';
import { v, Hh, Lt } from '../../vendor/runtime.js';

function EventSelector({
  global: e = false
}) {
  return v.jsx("div", {
    className: "scope",
    children: v.jsx(Hh, {
      size: "small",
      disableClearable: true,
      noOptionsText: localEO("No options"),
      openText: localEO("Open"),
      closeText: localEO("Close"),
      options: e ? [{
        id: -1,
        name: localEO("Semua event")
      }, ...activeEvents()] : activeEvents(),
      getOptionLabel: t => t.name,
      isOptionEqualToValue: (t, o) => t.id === o.id,
      value: e ? state.data.events[state.filterId] || {
        id: -1,
        name: localEO("Semua event")
      } : currentEvent(),
      onChange: (t, o) => {
        e ? (state.filterId = o.id, state.refresh()) : navigate(state.page, o.id);
      },
      renderInput: t => v.jsx(Lt, {
        ...t,
        placeholder: "Pilih event"
      })
    })
  });
}

function PageHeader({
  n: e,
  d: t,
  children: o,
  global: r = false
}) {
  return v.jsxs(PanelHeader, {
    main: true,
    n: e || menuItems.find(n => n[0] === state.page)?.[1],
    d: t ?? (r ? "" : currentEvent().name),
    children: [!r && v.jsx(EventSelector, {}), o]
  });
}

export { PageHeader, EventSelector };
