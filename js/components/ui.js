import { v, wt, Pa, qt, Lr, pu, fo, mo } from '../../vendor/runtime.js';

const AppIcon = ({
  n: e,
  c: t = ""
}) => e === "reicon:home-smile" ? v.jsxs("svg", {
  className: "home-smile " + t, width: 22, height: 22, viewBox: "0 0 24 24",
  fill: "none", stroke: "currentColor", strokeWidth: 1.85, strokeLinecap: "round",
  strokeLinejoin: "round", "aria-hidden": true,
  children: [v.jsx("path", { d: "M2 10.5 12 2l10 8.5M4 9v12h16V9" }),
    v.jsx("path", { d: "M8.4 13.5a3.9 3.9 0 0 0 7.2 0" })]
}) : ["x", "shield-check"].includes(e) ? (0, v.jsx)("svg", {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  stroke: "currentColor",
  fill: "none",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  children: (0, v.jsx)("path", {
    d: e === "x" ? "M5 5L19 19M5 19L19 5" : "M12 3L21 6V11Q21 18 12 22Q3 18 3 11V6Z M8 12L11 15L16 10"
  })
}) : v.jsx("i", {
  className: "tabler-" + e + " " + t
});

const icon = e => v.jsx(AppIcon, {
  n: e
});

const ActionButton = ({
  children: e,
  i: t,
  on: o,
  v: r = "contained",
  c: n = "primary",
  ...i
}) => v.jsx(wt, {
  variant: r,
  color: n,
  startIcon: t ? icon(t) : void 0,
  onClick: o,
  ...i,
  children: e
});

const IconButton = ({
  n: e,
  on: t,
  t: o = e === "x" ? "Tutup" : e,
  ...r
}) => v.jsx(Pa, {
  title: o,
  children: v.jsx("span", {
    children: v.jsx(qt, {
      "aria-label": o,
      onClick: t,
      ...r,
      children: icon(e)
    })
  })
});

const StatusChip = ({
  children: e,
  c: t = "primary"
}) => v.jsx(Lr, {
  size: "small",
  variant: "tonal",
  color: t,
  label: e
});

const IconTile = ({
  i: e,
  c: t = "primary"
}) => v.jsx(pu, {
  variant: "rounded",
  sx: {
    bgcolor: t + ".lightOpacity",
    color: t + ".main",
    width: 42,
    height: 42
  },
  children: icon(e)
});

const Panel = ({
  s: e = "full",
  children: t,
  cls: o = "",
  flat: r = false
}) => v.jsx(fo, {
  className: e + " " + o,
  children: r ? t : v.jsx(mo, {
    children: t
  })
});

const PanelHeader = ({
  n: e,
  d: t,
  children: o,
  main: r
}) => v.jsxs("div", {
  className: r ? "head" : "panelhead",
  children: [v.jsxs("div", {
    children: [r ? v.jsx("h1", {
      children: e
    }) : v.jsx("h2", {
      children: e
    }), t && v.jsx("p", {
      children: t
    })]
  }), v.jsx("div", {
    className: "actions",
    children: o
  })]
});

const Brand = () => v.jsxs("div", {
  className: "brand",
  children: [v.jsxs("svg", {
    viewBox: "0 0 36 32",
    children: [v.jsx("path", {
      fill: "#7367f0",
      d: "M1 9 18 0l17 9-17 9zM1 13l15 8v11L1 24z"
    }), v.jsx("path", {
      fill: "#a398ff",
      d: "m20 21 15-8v8l-15 8z"
    })]
  }), v.jsxs("div", {
    children: ["PTC ", v.jsx("span", {
      children: "Engage"
    })]
  })]
});

export { icon, Brand, IconButton, AppIcon, Panel, ActionButton, IconTile, PanelHeader, StatusChip };
