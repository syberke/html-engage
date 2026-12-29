import { Panel, StatusChip, ActionButton } from '../components/ui.js';
import { currentEvent } from '../core/state.js';
import { formatDate, statusColor } from '../core/format.js';
import { localEO } from '../i18n/language.js';
import { uQ, v } from '../../vendor/runtime.js';

function QrCode({
  code: e
}) {
  let t = uQ.default(0, "M");
  return t.addData(e), t.make(), v.jsx("div", {
    className: "qr",
    dangerouslySetInnerHTML: {
      __html: t.createSvgTag(6, 18)
    }
  });
}

function Ticket({
  p: e
}) {
  return v.jsx("div", {
    className: "mid stack",
    style: {
      maxWidth: 560,
      margin: "auto"
    },
    children: v.jsx(Panel, {
      children: v.jsxs("div", {
        className: "stack",
        children: [v.jsx("h2", {
          children: currentEvent().name
        }), v.jsxs("p", {
          children: [formatDate(currentEvent().startAtUtc), " \xB7 ", currentEvent().location]
        }), v.jsx(QrCode, {
          code: e.code
        }), v.jsx("b", {
          children: e.code
        }), v.jsxs("div", {
          children: [e.name, " \xB7 ", e.pack]
        }), v.jsx("div", {
          children: v.jsx(StatusChip, {
            c: statusColor(e.status),
            children: e.status
          })
        }), v.jsx("small", {
          children: "Tiket simulasi \xB7 Tidak berlaku untuk acara nyata"
        }), v.jsx(ActionButton, {
          on: () => window.print(),
          i: "printer",
          children: localEO("Cetak tiket")
        })]
      })
    })
  });
}

export { Ticket, QrCode };
