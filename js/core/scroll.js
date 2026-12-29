const hideScrollEO = new WeakMap();

document.addEventListener("scroll", ({
  target
}) => {
  const el = target === document ? document.documentElement : target;
  if (!el.classList) return;
  el.classList.remove("eo-scroll-fade");
  el.classList.add("eo-moving");
  clearTimeout(hideScrollEO.get(el));
  hideScrollEO.set(el, setTimeout(() => {
    el.classList.add("eo-scroll-fade");
    el.classList.remove("eo-moving");
    hideScrollEO.set(el, setTimeout(() => el.classList.remove("eo-scroll-fade"), 270));
  }, 550));
}, {
  capture: true,
  passive: true
});
