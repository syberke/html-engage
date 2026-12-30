import { ActionButton } from './ui.js';
import { De, v, Nf, mT, Wo } from '../../vendor/runtime.js';
import { InputField } from './input.js';

function DynamicForm({
  defs: e,
  initial: t = {},
  on: o,
  submit: r = "Simpan",
  cancel,
  children: n
}) {
  let [i, a] = De.useState({
      ...t
    }),
    [s, l] = De.useState("");
  return v.jsxs("form", {
    className: "stack",
    onSubmit: async c => {
      c.preventDefault();
      let p = await o(i);
      typeof p == "string" && l(p);
    },
    children: [e.map(([c, p, u = "text", d = false]) => u === "check" ? v.jsx(Nf, {
      control: v.jsx(mT, {
        checked: !!i[c],
        onChange: f => a({
          ...i,
          [c]: f.target.checked
        })
      }),
      label: p
    }, c) : v.jsx(InputField, {
      n: c,
      l: p,
      required: !d,
      v: i[c],
      items: Array.isArray(u) ? u : null,
      type: Array.isArray(u) || u === "textarea" ? "text" : u,
      multiline: u === "textarea",
      minRows: u === "textarea" ? 3 : void 0,
      inputProps: u === "number" ? {
        min: 0
      } : void 0,
      on: f => a({
        ...i,
        [c]: u === "number" && f !== "" ? +f : f
      })
    }, c)), typeof n==="function"?n({checked:!!i.consent,onChange:consent=>a({...i,consent})}):n, s && v.jsx(Wo, {
      severity: "error",
      children: s
    }), v.jsxs("div", {className:"actions", children:[
      v.jsx(ActionButton, {type:"submit", children:r}),
      cancel && v.jsx(ActionButton,{type:"button",v:"tonal",c:"secondary",on:cancel,children:"Batal"})
    ]})]
  });
}

export { DynamicForm };
