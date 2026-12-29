import { EventPreview, ContentBlock } from './event-preview.js';
import { Panel } from './ui.js';
import { state } from '../core/state.js';
import { v } from '../../vendor/runtime.js';

const defaultTheme = {
  fontFamily: "Public Sans",
  headingFontFamily: "Public Sans",
  baseFontSize: 15,
  primaryColor: "#7367f0",
  secondaryColor: "#00bad1",
  backgroundColor: "#f8f7fa",
  textColor: "#444050",
  buttonRadius: 6,
  containerWidth: 1170
};

const defaultMicrosite = {
  theme: defaultTheme,
  sponsor: {
    elements: []
  },
  blocks: [],
  styles: {}
};

function Microsite({
  e,
  m: t,
  preview: o = false
}) {
  let r = t.theme || defaultTheme,
    n = t.sponsor?.elements || [],
    i = a => /^https?:\/\//.test(a || "") ? a : null;
  return v.jsxs("div", {
    className: "web stack",
    style: {
      background: r.backgroundColor,
      color: r.textColor,
      fontFamily: r.fontFamily,
      fontSize: r.baseFontSize,
      maxWidth: r.containerWidth,
      margin: "auto",
      paddingLeft: t.left,
      paddingRight: t.right,
      "--accent": r.secondaryColor,
      "--btn": r.buttonRadius + "px"
    },
    children: [v.jsx(EventPreview, {
      e,
      m: {
        ...t,
        color: r.primaryColor
      },
      preview: o
    }), t.parts.filter(a => !t.hidden?.includes(a) && !(a === "Agenda" && !e.cfg.enabledModules.includes("agenda")) && !(a === "Narasumber" && !e.cfg.enabledModules.includes("speakers"))).map(a => {
      let s = t.styles?.[a] || {},
        l = t.blocks?.find(c => c.id === a);
      return v.jsx("div", {
        style: {
          textAlign: s.align || "left",
          padding: +s.space || 0,
          ...(s.edge && s.edge !== "none" ? {
            [s.edge === "frame" ? "border" : "border" + s.edge]: "2px solid " + r.secondaryColor
          } : {})
        },
        children: l ? v.jsx(Panel, {
          children: v.jsxs("div", {
            className: "stack",
            children: [l.img && v.jsx("img", {
              style: {
                width: "100%",
                cursor: "zoom-in"
              },
              src: l.img,
              onClick: () => state.openDialog(l.title, v.jsx("img", {
                width: "100%",
                src: l.img
              }), "lg")
            }), v.jsx("h2", {
              children: l.title
            }), v.jsx("p", {
              style: {
                whiteSpace: "pre-wrap"
              },
              children: l.body
            }), l.cta && i(l.url) && v.jsxs("a", {
              href: i(l.url),
              target: "_blank",
              rel: "noopener",
              children: [l.cta, " \u2197"]
            })]
          })
        }) : v.jsx(ContentBlock, {
          n: a,
          e
        })
      }, a);
    }), n.length > 0 && v.jsx("div", {
      className: "actions pad",
      children: n.map(a => v.jsx("a", {
        href: i(a.actionValue) || void 0,
        target: "_blank",
        rel: "noopener",
        children: a.assetUrl ? v.jsx("img", {
          alt: a.altText,
          src: a.assetUrl,
          style: {
            width: 100,
            height: 66,
            objectFit: "contain"
          }
        }) : a.altText
      }, a.id))
    })]
  });
}

export { defaultMicrosite, Microsite };
