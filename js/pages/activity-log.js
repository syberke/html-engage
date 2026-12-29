import { DataTable } from '../components/table.js';
import { PageHeader } from '../components/page-header.js';
import { Panel } from '../components/ui.js';
import { state } from '../core/state.js';
import { tableCell } from '../components/charts.js';
import { v } from '../../vendor/runtime.js';

function ActivityLog() {
  return v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {
      global: true
    }), v.jsx(Panel, {
      flat: true,
      children: v.jsx(DataTable, {
        title: "Log",
        heads: ["Urutan", "Aktivitas", "Akun"],
        rows: state.data.logs.map((e, t) => tableCell([state.data.logs.length - t, e, state.userName]))
      })
    })]
  });
}

export { ActivityLog };
