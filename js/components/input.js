import { v, Lt, io } from '../../vendor/runtime.js';

function InputField({
  l: e,
  n: t,
  v: o,
  on: r,
  items: n,
  type: i = "text",
  ...a
}) {
  return v.jsx(Lt, {
    fullWidth: true,
    name: t,
    label: e,
    type: i,
    select: !!n,
    ...(r ? {
      value: o ?? "",
      onChange: s => r(s.target.value)
    } : {
      defaultValue: o ?? ""
    }),
    ...a,
    children: n?.map(s => v.jsx(io, {
      value: s.id ?? s,
      children: s.name ?? s
    }, s.id ?? s))
  });
}

export { InputField };
