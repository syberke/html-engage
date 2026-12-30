import { allowed } from '../core/access.js';
import { BoothSelector } from '../components/booth-selector.js';
import { DataTable } from '../components/table.js';
import { De, v, Wo } from '../../vendor/runtime.js';
import { InputField } from '../components/input.js';
import { PageHeader } from '../components/page-header.js';
import { Panel, PanelHeader, ActionButton, StatusChip } from '../components/ui.js';
import { createQuiz } from '../data/demo.js';
import { currentBooth, currentEvent, state } from '../core/state.js';
import { isBoothPage } from '../core/menu.js';
import { langEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { tableCell } from '../components/charts.js';

function QuizSession() {
  let e = isBoothPage() ? currentBooth() : currentEvent(),
    t = e.quiz || createQuiz(),
    o = t.questions,
    [r, n] = De.useState(-1),
    [i, a] = De.useState(0),
    [s, l] = De.useState(""),
    c = o[r],
    p = e.scores ??= [],
    [u, d] = De.useState(t.defaultQuestionDurationSeconds);
  function f(h) {
    if(!allowed('process'))return;
    let g = i + +(h === c.correctAnswerIndex);
    a(g), n(r + 1), d(t.defaultQuestionDurationSeconds), r + 1 === o.length && (p.push({
      name: s,
      score: g,
      total: o.length
    }), logAction("Quiz selesai \xB7 " + s));
  }
  return De.useEffect(() => {
    if (!c) return;
    let h = setTimeout(() => u <= 1 ? f(-1) : d(u - 1), 1e3);
    return () => clearTimeout(h);
  }, [r, u]), v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {
      n: "Quiz Session",
      children: isBoothPage() && v.jsx(BoothSelector, {})
    }), v.jsxs("div", {
      className: "stack",
      children: [v.jsxs(Panel, {
        children: [v.jsx(PanelHeader, {
          n: t.name || "Quiz",
          d: t.description
        }), t.enabled ? o.length ? r < 0 ? v.jsxs("div", {
          className: "stack",
          children: [v.jsx(InputField, {
            l: t.mode === "Verified" ? "Kode tiket peserta" : "Nama peserta",
            v: s,
            on: l
          }), v.jsxs(ActionButton, {
            disabled: !allowed('process') || !s.trim(),
            on: () => {
              if (t.mode === "Verified") {
                let h = currentEvent().people.find(g => g.code.toLowerCase() === s.trim().toLowerCase());
                if (!h) return state.notify("Tiket tidak ditemukan di event ini.");
                l(h.name);
              }
              n(0);
            },
            children: [langEO("Mulai kuis · ", "Start quiz · "), o.length, langEO(" soal", o.length === 1 ? " question" : " questions")]
          })]
        }) : c ? v.jsxs("div", {
          className: "stack",
          children: [v.jsxs(StatusChip, {
            children: [u, " detik"]
          }), v.jsx("h2", {
            children: c.questionText
          }), c.existingImageUrl && v.jsx("img", {
            className: "cover",
            src: c.existingImageUrl
          }), v.jsx("div", {
            className: "fields",
            children: ["A", "B", "C", "D"].map((h, g) => v.jsxs(ActionButton, {
              v: "tonal",
              on: () => f(g),
              children: [h, ". ", c["answer" + h]]
            }, h))
          })]
        }) : v.jsxs(v.Fragment, {
          children: [v.jsxs("h1", {
            children: ["Skor ", i, " / ", o.length]
          }), v.jsx(ActionButton, {
            on: () => {
              n(-1), a(0), l("");
            },
            children: "Sesi baru"
          })]
        }) : v.jsx(Wo, {
          severity: "info",
          children: "Tambahkan soal di Quiz Configuration."
        }) : v.jsx(Wo, {
          severity: "info",
          children: "Aktifkan quiz di Quiz Configuration."
        })]
      }), v.jsx(Panel, {
        flat: true,
        children: v.jsx(DataTable, {
          heads: ["Peserta", "Benar", "Jumlah soal"],
          rows: p.slice().sort((h, g) => g.score - h.score).map(h => tableCell([h.name, h.score, h.total]))
        })
      })]
    })]
  });
}

export { QuizSession };
