import { vxH as element,vxPct,vxProgress } from '../components/dashboard.js';
import { langEO as L } from '../i18n/language.js';
import { allowed } from '../core/access.js';
import { ActionButton, Panel, icon, IconButton } from '../components/ui.js';
import { De, v, Oy, My, xu, Qa, ZK, eQ } from '../../vendor/runtime.js';
import { InputField } from '../components/input.js';
import { PageHeader } from '../components/page-header.js';
import { currentEvent, state } from '../core/state.js';
import { defaultMicrosite, Microsite } from '../components/microsite.js';
import { localEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { navigate } from '../router.js';
import { newId } from '../core/format.js';
import { primaryColor } from '../components/charts.js';
import { readImage } from '../data/demo.js';

function MicrositeEditor() {
  let e = currentEvent(),
    [t, o] = De.useState(structuredClone({
      ...defaultMicrosite,
      ...(e.draftSite || e.micro)
    })),
    [r, n] = De.useState(0),
    [i, a] = De.useState(0),
    [s, l] = De.useState(null),
    [c, p] = De.useState(t.parts[0]),
    u = t.styles[c] || {},
    d = t.blocks.find(m => m.id === c),
    f = m => o(x => ({
      ...x,
      ...m
    })),
    h = m => f({
      styles: {
        ...t.styles,
        [c]: {
          ...u,
          ...m
        }
      }
    }),
    g = m => f({
      blocks: t.blocks.map(x => x === d ? {
        ...x,
        ...m
      } : x)
    });
  function T(m, x) {
    if (m == null || x < 0 || x >= t.parts.length) return;
    let C = t.parts.slice();
    C.splice(x, 0, C.splice(m, 1)[0]), f({
      parts: C
    }), l(null);
  }
  function y() {
    if(!allowed('publish'))return;
    e.versions ??= [], e.versions.unshift(structuredClone(e.micro)), e.micro = structuredClone(t), e.draftSite = null, logAction("Microsite dipublikasikan ke portal demo");
  }
  const visible=t.parts.filter(id=>!t.hidden?.includes(id)&&!(id==="Agenda"&&!e.cfg.enabledModules.includes("agenda"))&&!(id==="Narasumber"&&!e.cfg.enabledModules.includes("speakers"))).length;
  return v.jsxs(v.Fragment, {
    children: [v.jsxs(PageHeader, {
      children: [v.jsx(ActionButton, {
        v: "tonal",
        i: "device-floppy",disabled:!allowed('edit'),
        on: () => {
          if(!allowed('edit'))return;
          e.draftSite = t, logAction("Draft microsite disimpan");
        },
        children: localEO("Simpan draft")
      }), v.jsx(ActionButton, {
        i: "world",
        on: y,disabled:!allowed('publish'),
        children: localEO("Publish")
      })]
    }), element(Panel,{cls:'site-status'},element('div',{className:'row'},
      element('strong',null,L('Bagian ditampilkan','Visible sections'),' · ',visible,' / ',t.parts.length,' (',vxPct(visible,t.parts.length),'%)'),
      element('span',null,icon('history'),' ',e.versions?.length||0,L(' versi',' versions')),
      element('span',{className:e.draftSite?'caution':'positive'},e.draftSite?L('Draf tersimpan','Draft saved'):L('Pratinjau lokal','Local preview'))),
      vxProgress(vxPct(visible,t.parts.length))), v.jsxs("div", {
      className: "grid",
      children: [v.jsxs(Panel, {
        s: "s5",
        children: [v.jsx(Oy, {
          value: r,
          onChange: (m, x) => n(x),
          variant: "scrollable",
          allowScrollButtonsMobile: true,
          children: ["Konten", "Section", "Tema", "Sponsor", "Riwayat"].map(m => v.jsx(My, {
            label: m
          }, m))
        }), v.jsx("div", {
          className: "stack",
          style: {
            marginTop: 22
          },
          children: r === 0 ? v.jsxs(v.Fragment, {
            children: [v.jsx(InputField, {
              l: "Judul utama",
              v: t.headline ?? e.name,
              on: m => f({
                headline: m
              })
            }), v.jsx(InputField, {
              l: localEO("Deskripsi"),
              multiline: true,
              minRows: 4,
              v: t.description ?? e.description,
              on: m => f({
                description: m
              })
            }), v.jsx(InputField, {
              l: "Tombol registrasi \xB7 opsional",
              v: t.cta,
              on: m => f({
                cta: m
              })
            }), v.jsx("div", {
              className: "fields",
              children: ["left", "right"].map((m, x) => v.jsx(InputField, {
                type: "number",
                l: x ? "Margin kanan" : "Margin kiri",
                v: t[m],
                on: C => f({
                  [m]: Math.min(120, Math.max(0, +C))
                })
              }, m))
            }), v.jsx(ActionButton, {
              v: "outlined",
              on: () => navigate("edit", state.eventId, "public-content"),
              children: "Benefit & informasi tambahan"
            })]
          }) : r === 1 ? v.jsxs(v.Fragment, {
            children: [v.jsx("small", {
              children: "Geser baris untuk mengubah urutan. Pilih judul untuk mengatur tampilannya."
            }), v.jsx("div", {
              children: t.parts.map((m, x) => v.jsxs("div", {
                className: "flex",
                draggable: true,
                onDragStart: () => l(x),
                onDragOver: C => C.preventDefault(),
                onDrop: () => T(s, x),
                children: [icon("grip-vertical"), v.jsx("a", {
                  className: "grow",
                  style: {
                    color: c === m ? primaryColor : "inherit"
                  },
                  onClick: () => p(m),
                  children: t.blocks.find(C => C.id === m)?.title ?? m
                }), v.jsx(IconButton, {
                  n: "arrow-up",
                  on: () => T(x, x - 1)
                }), v.jsx(IconButton, {
                  n: "arrow-down",
                  on: () => T(x, x + 1)
                }), v.jsx(xu, {
                  checked: !t.hidden?.includes(m),
                  onChange: (C, S) => f({
                    hidden: S ? t.hidden.filter(w => w !== m) : [...(t.hidden || []), m]
                  })
                })]
              }, m))
            }), v.jsx(ActionButton, {
              i: "plus",
              v: "tonal",
              on: () => {
                let m = newId();
                f({
                  blocks: [...t.blocks, {
                    id: m,
                    title: "Bagian baru",
                    body: ""
                  }],
                  parts: [...t.parts, m]
                }), p(m);
              },
              children: "Tambah section"
            }), v.jsx(Qa, {}), d && v.jsxs(v.Fragment, {
              children: [v.jsx(InputField, {
                l: "Judul",
                v: d.title,
                on: m => g({
                  title: m
                })
              }), v.jsx(InputField, {
                multiline: true,
                minRows: 3,
                l: "Konten",
                v: d.body,
                on: m => g({
                  body: m
                })
              }), v.jsxs(ActionButton, {
                component: "label",
                v: "tonal",
                children: ["Upload gambar", v.jsx("input", {
                  type: "file",
                  accept: "image/*",
                  hidden: true,
                  onChange: async m => {
                    m.target.files[0] && g({
                      img: await readImage(m.target.files[0])
                    });
                  }
                })]
              }), v.jsx(InputField, {
                l: "Label tautan",
                v: d.cta,
                on: m => g({
                  cta: m
                })
              }), v.jsx(InputField, {
                l: "URL https://",
                v: d.url,
                on: m => g({
                  url: m
                })
              }), v.jsx(ActionButton, {
                c: "error",
                v: "text",
                on: () => {
                  f({
                    parts: t.parts.filter(m => m !== c),
                    blocks: t.blocks.filter(m => m !== d)
                  }), p("Tentang");
                },
                children: "Hapus section"
              })]
            }), v.jsx(InputField, {
              l: "Posisi garis",
              items: ["none", "Top", "Bottom", "Left", "Right", "frame"],
              v: u.edge || "none",
              on: m => h({
                edge: m
              })
            }), v.jsx(InputField, {
              l: "Perataan",
              items: ["left", "center", "right"],
              v: u.align || "left",
              on: m => h({
                align: m
              })
            }), v.jsx(InputField, {
              l: "Padding",
              type: "number",
              v: u.space || 0,
              on: m => h({
                space: Math.min(60, +m)
              })
            })]
          }) : r === 2 ? v.jsx(ZK, {
            theme: t.theme,
            fonts: ["Public Sans", "Arial", "Georgia", "Verdana"],
            onChange: m => f({
              theme: m
            })
          }) : r === 3 ? v.jsx(eQ, {
            section: t.sponsor,
            onUploadAsset: readImage,
            onChange: m => f({
              sponsor: m
            })
          }) : v.jsxs(v.Fragment, {
            children: [v.jsxs("p", {
              children: [e.versions?.length || 0, " versi terdahulu"]
            }), e.versions?.map((m, x) => v.jsxs(ActionButton, {
              v: "tonal",
              on: () => o(structuredClone({
                ...defaultMicrosite,
                ...m
              })),
              children: ["Muat versi ", e.versions.length - x, " ke editor"]
            }, x))]
          })
        })]
      }), v.jsxs("div", {
        className: "s7",
        children: [v.jsxs("div", {
          className: "row",
          style: {
            marginBottom: 18
          },
          children: [v.jsx("h2", {
            children: "Live preview"
          }), v.jsxs("div", {
            className: "actions",
            children: [v.jsx(IconButton, {
              n: "device-desktop","aria-pressed":i===0,t:"Desktop",
              on: () => a(0)
            }), v.jsx(IconButton, {
              n: "device-mobile","aria-pressed":i===1,t:"Mobile",
              on: () => a(1)
            }), v.jsx(IconButton, {
              n: "maximize",
              on: () => state.openDialog("Preview", v.jsx(Microsite, {
                e,
                m: t,
                preview: true
              }), "lg")
            })]
          })]
        }), v.jsx("div", {
          style: {
            maxWidth: i ? 390 : "100%",
            margin: "auto"
          },
          children: v.jsx(Microsite, {
            e,
            m: t,
            preview: true
          })
        })]
      })]
    })]
  });
}

export { MicrositeEditor };
