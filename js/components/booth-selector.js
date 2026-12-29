import { InputField } from './input.js';
import { currentEvent, state } from '../core/state.js';
import { navigate } from '../router.js';
import { v } from '../../vendor/runtime.js';

function BoothSelector() {
  let e = currentEvent();
  return v.jsx("div", {
    style: {
      maxWidth: 210
    },
    children: v.jsx(InputField, {
      items: e.booths.map((t, o) => ({
        name: t.name,
        id: o
      })),
      v: state.boothId,
      on: t => {
        state.boothId = t, navigate(state.page);
      }
    })
  });
}

export { BoothSelector };
