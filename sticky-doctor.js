// Says why position: sticky does not stick, and suggests the CSS.
// Paste into the browser console, select the element in the Elements panel, then run: stickyDoctor.check($0)

globalThis.stickyDoctor = (() => {
  const style = (el) => el.ownerDocument.defaultView.getComputedStyle(el);
  const num = (v) => parseFloat(v) || 0;

  function name(el) {
    if (el.id) return "#" + el.id;
    const cls = [...el.classList].slice(0, 2).map((c) => "." + c).join("");
    return cls || el.tagName.toLowerCase();
  }

  // The box the element sticks in: the first parent whose overflow is not visible or clip.
  // overflow on <body> normally belongs to the window, unless <html> has its own.
  function scrollBox(el) {
    const doc = el.ownerDocument, html = doc.documentElement;
    const free = (v) => v === "visible" || v === "clip";
    for (let up = el.parentElement; up && up !== html; up = up.parentElement) {
      const s = style(up);
      if (free(s.overflowX) && free(s.overflowY)) continue;
      if (up === doc.body && free(style(html).overflowX) && free(style(html).overflowY)) continue;
      return up;
    }
    return null;                                 // the window itself
  }

  function check(el) {
    if (!el) throw new Error("Pass the element, for example stickyDoctor.check($0)");
    const s = style(el), parent = el.parentElement, p = style(parent), view = el.ownerDocument.defaultView;
    const problems = [];
    const add = (id, on, reason, fix) => problems.push({ id, element: on, name: name(on), reason, fix });

    if (s.position !== "sticky") {
      add("position", el, `has position: ${s.position}, so another rule wins or the property is missing`, "position: sticky");
    }

    // Computed top is "auto" when it was never set
    if (s.top === "auto" && s.bottom === "auto") {
      add("offset", el, "has no top or bottom value, so it never knows where to stop", "top: 20px");
    }

    const box = scrollBox(el);
    if (box && box.scrollHeight <= box.clientHeight + 1) {
      const b = style(box);
      add("overflow", box, `has overflow: ${b.overflow}, so the element sticks to this box, and this box does not scroll`, "overflow: clip");
    }

    // Sticky only travels inside its parent
    const room = parent.clientHeight - num(p.paddingTop) - num(p.paddingBottom);
    const height = el.offsetHeight + num(s.marginTop) + num(s.marginBottom);
    if (room - height <= 1) {
      const stretched = /flex|grid/.test(p.display) && /normal|stretch/.test(s.alignSelf === "auto" ? p.alignItems : s.alignSelf) && parent.children.length > 1;
      if (stretched) add("stretch", el, `is stretched to the full height of ${name(parent)}, so it has no room to move`, "align-self: start");
      else add("room", parent, "is exactly as tall as the sticky element, so there is no room to move", "height: 100%");
    }

    const seen = box ? box.clientHeight : view.innerHeight;
    if (!problems.length && s.top !== "auto" && el.offsetHeight + num(s.top) > seen) {
      add("tall", el, `is taller than the ${box ? "scroll box" : "window"}, so its lower part is hidden while it sticks`, `max-height: calc(100vh - ${s.top}); overflow-y: auto`);
    }

    if (problems.length) console.table(problems.map(({ name, reason, fix }) => ({ element: name, reason, fix })));
    else console.log(`Nothing blocks ${name(el)}. It should stick.`);
    return problems;
  }

  return { check };
})();
