import { Microsite } from '../components/microsite.js';
import { Panel, PanelHeader, ActionButton, icon } from '../components/ui.js';
import { currentEvent, state, coverImage } from '../core/state.js';
import { formatPrice } from '../core/format.js';
import { localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { renderContent } from '../components/event-preview.js';
import { v, Wo } from '../../vendor/runtime.js';
import { vxH } from '../components/dashboard.js';

function EventDetail() {
  const e = currentEvent();
  return v.jsx("div", {
    className: "stack",
    children: v.jsxs("div", {
      className: "grid",
      children: [v.jsx("div", {
        className: "s8",
        children: v.jsx(Microsite, {
          e,
          m: e.micro
        })
      }), v.jsxs("div", {
        className: "s4 stack",
        style: {
          alignSelf: "start"
        },
        children: [e.dashboardNotice && vxH(Wo, {
          severity: "info",
          sx: {
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere"
          }
        }, e.dashboardNotice), v.jsxs(Panel, {
          children: [v.jsx(PanelHeader, {
            n: "Pilihan tiket"
          }), v.jsxs("div", {
            className: "stack",
            children: [e.packages.map((a, s) => v.jsxs("div", {
              className: "row",
              children: [v.jsxs("div", {
                children: [v.jsx("b", {
                  children: a.name
                }), v.jsx("p", {
                  children: a.benefits
                })]
              }), v.jsx("b", {
                children: formatPrice(a.price)
              })]
            }, s)), renderContent(e) && e.micro.cta && v.jsx(ActionButton, {
              on: () => navigate("register"),
              children: e.micro.cta
            })]
          })]
        }), v.jsxs(Panel, {
          children: [v.jsx(PanelHeader, {
            n: e.registrationImageTitle
          }), v.jsx("img", {
            className: "cover pointer",
            onClick: () => state.openDialog(e.registrationImageTitle, v.jsx("img", {
              style: {
                width: "100%"
              },
              src: e.registrationImageUrl || coverImage(e)
            }), "md"),
            src: e.registrationImageUrl || coverImage(e)
          })]
        }), e.cfg.enabledModules.includes("booths") && e.booths.length > 0 && v.jsxs(Panel, {
          children: [v.jsx(PanelHeader, {
            n: "Virtual Queue"
          }), e.booths.map((a, s) => v.jsxs("button", {
            className: "navlink",
            onClick: () => {
              state.boothId = s, navigate("join");
            },
            children: [icon("building-store"), a.name, icon("arrow-right")]
          }, s))]
        }), e.quiz.enabled && v.jsx(ActionButton, {
          v: "tonal",
          on: () => navigate("publicquiz"),
          children: localEO("Ikuti quiz")
        })]
      })]
    })
  });
}

export { EventDetail };
