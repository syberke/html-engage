import { De } from '../../vendor/runtime.js';
import { Ke, Card, Field } from '../components/controls.js';
import { localEO, stampEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { state } from '../core/state.js';

function LegalEO() {
  const [kind, set] = De.useState("terms");
  return De.default.createElement("div", {
    className: "stack"
  }, De.default.createElement("div", {
    className: "actions"
  }, ["terms", "privacy"].map(k => De.default.createElement(Ke, {
    key: k,
    v: kind === k ? "tonal" : "text",
    on: () => set(k)
  }, k === "terms" ? localEO("Terms & Conditions") : localEO("Privacy Policy")))), De.default.createElement(DocumentEO, {
    key: kind,
    kind
  }));
}

function DocumentEO({
  kind
}) {
  const versions = state.data.documents?.[kind] || [],
    [doc, edit] = De.useState(state.data.drafts?.[kind] || versions[0] || {
      text: kind === "terms" ? state.data.policy : ""
    });
  const preview = doc.pdf ? De.default.createElement("iframe", {
    width: "100%",
    height: "360",
    title: "PDF",
    src: doc.pdf
  }) : De.default.createElement("div", {
    style: {
      whiteSpace: "pre-wrap"
    }
  }, (doc.text || "").split(/(\*\*[^*]+\*\*)/g).map((p, i) => i % 2 ? De.default.createElement("b", {
    key: i
  }, p.slice(2, -2)) : p));
  return De.default.createElement("div", {
    className: "grid"
  }, De.default.createElement(Card, {
    s: "s6"
  }, De.default.createElement("div", {
    className: "stack"
  }, De.default.createElement("h2", null, localEO("Editor dokumen")), De.default.createElement("div", {
    className: "actions"
  }, De.default.createElement(Ke, {
    v: "tonal",
    on: () => edit({
      text: doc.text
    })
  }, localEO("Teks")), De.default.createElement(Ke, {
    component: "label",
    v: "outlined"
  }, "Upload PDF", De.default.createElement("input", {
    hidden: true,
    type: "file",
    accept: "application/pdf",
    onChange: async e => {
      let f = e.target.files[0];
      if (!f) return;
      if (f.type !== "application/pdf" || f.size > 10485760) return state.notify("Pilih PDF maksimal 10 MB");
      let reader = new FileReader();
      reader.onload = () => edit({
        ...doc,
        pdf: reader.result,
        file: f.name
      });
      reader.readAsDataURL(f);
    }
  }))), doc.pdf ? doc.file : De.default.createElement(Field, {
    l: localEO("Isi dokumen"),
    multiline: true,
    minRows: 7,
    v: doc.text || "",
    on: text => edit({
      text
    })
  }), De.default.createElement("small", null, "Gunakan **teks** untuk huruf tebal."), De.default.createElement("div", {
    className: "actions"
  }, De.default.createElement(Ke, {
    v: "tonal",
    on: () => {
      (state.data.drafts ??= {})[kind] = doc;
      logAction("Draft disimpan");
    }
  }, localEO("Simpan draft")), De.default.createElement(Ke, {
    disabled: !doc.pdf && !doc.text?.trim(),
    on: () => {
      (state.data.documents ??= {})[kind] = [{
        ...doc,
        date: Date.now()
      }, ...versions];
      if (state.data.drafts) delete state.data.drafts[kind];
      state.data.policy = ["terms", "privacy"].map(k => state.data.documents[k]?.[0]).filter(Boolean).map(x => x.pdf ? x.file : x.text.replaceAll("**", "")).join("\n\n");
      logAction("Versi baru diterbitkan di demo");
    }
  }, localEO("Publish"))))), De.default.createElement(Card, {
    s: "s6"
  }, De.default.createElement("div", {
    className: "stack"
  }, De.default.createElement("h2", null, localEO("Preview")), preview, De.default.createElement("h3", null, localEO("Riwayat versi")), versions.length ? versions.map((x, i) => De.default.createElement(Ke, {
    key: i,
    v: "text",
    on: () => edit(x)
  }, "v", versions.length - i, " \xB7 ", stampEO(x.date))) : localEO("Belum diterbitkan"))));
}

function PublicPolicy() {
  return state.data.documents ? De.default.createElement("div", null, ["terms", "privacy"].map(k => {
    let x = state.data.documents[k]?.[0];
    return x ? De.default.createElement("div", {
      key: k
    }, x.pdf ? De.default.createElement("a", {
      href: x.pdf,
      download: x.file
    }, x.file) : De.default.createElement("p", {
      style: {
        whiteSpace: "pre-wrap"
      }
    }, x.text.replaceAll("**", ""))) : null;
  })) : De.default.createElement("p", null, state.data.policy);
}

export { LegalEO, PublicPolicy };
