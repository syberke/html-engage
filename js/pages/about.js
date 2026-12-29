import { DynamicForm } from '../components/form.js';
import { PageHeader } from '../components/page-header.js';
import { Panel } from '../components/ui.js';
import { logAction } from '../core/actions.js';
import { state } from '../core/state.js';
import { v } from '../../vendor/runtime.js';

function About() {
  let e = state.page === "legal" ? "policy" : "about";
  return v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {
      global: true
    }), v.jsx(Panel, {
      children: v.jsx(DynamicForm, {
        defs: [[e, e === "policy" ? "Ketentuan dan privasi" : "Tentang PTC Engage", "textarea"]],
        initial: {
          [e]: state.data[e]
        },
        on: t => {
          state.data[e] = t[e], logAction("Konten diperbarui");
        }
      })
    })]
  });
}

export { About };
