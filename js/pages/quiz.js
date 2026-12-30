import { allowed } from '../core/access.js';
import { ActionButton } from '../components/ui.js';
import { BoothSelector } from '../components/booth-selector.js';
import { De, v, $A, KK } from '../../vendor/runtime.js';
import { PageHeader } from '../components/page-header.js';
import { createQuiz, readImage } from '../data/demo.js';
import { isBoothPage } from '../core/menu.js';
import { logAction } from '../core/actions.js';
import { state, currentBooth, currentEvent } from '../core/state.js';

function Quiz() {
  let e = state.page === "bquiz" ? currentBooth() : currentEvent(),
    [t, o] = De.useState(()=>structuredClone(e.quiz || createQuiz()));
  return v.jsxs(v.Fragment, {
    children: [v.jsxs(PageHeader, {
      children: [isBoothPage() && v.jsx(BoothSelector, {}), v.jsx(ActionButton, {
        disabled: !allowed('edit'),
        on: async () => {
          if(!allowed('edit'))return;
          let r = $A(t);
          if (r) return state.notify(r);
          let n = structuredClone(t);
          for (let i of n.questions) i.imageFile && (i.existingImageUrl = await readImage(i.imageFile), delete i.imageFile);
          e.quiz = n, logAction("Konfigurasi quiz tersimpan");
        },
        children: "Simpan quiz"
      })]
    }), v.jsx(KK, {
      value: t,
      onChange: o,
      independent: true
    })]
  });
}

export { Quiz };
