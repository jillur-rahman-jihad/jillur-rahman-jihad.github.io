// Builds the agar plate in the hero: one antibiotic disc per project, a segmentation
// contour traced around each inhibition zone, and a live diameter readout.
(function () {
  const host = document.getElementById("plate");
  const caption = document.getElementById("plate-caption");
  if (!host) return;

  const NS = "http://www.w3.org/2000/svg";
  const C = 300;               // centre of the 600 x 600 viewBox
  const AGAR_R = 280;          // agar radius in px
  const PLATE_MM = 150;        // drawn as a 150 mm plate
  const PX_PER_MM = (AGAR_R * 2) / PLATE_MM;
  const RING = 180;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const discs = [
    { code: "R-CNN", href: "#research", r: 70, title: "Geometry-guided Mask R-CNN for inhibition zones", note: "Thesis, under review at PLOS Digital Health" },
    { code: "U-Net", href: "#p-unet", r: 58, title: "Attention U-Net for BRISC2025", note: "Image Processing" },
    { code: "LSTM", href: "#p-lstm", r: 50, title: "LSTM autoencoder for MAESTRO MIDI", note: "Neural Networks" },
    { code: "ML", href: "#p-ml", r: 62, title: "Customer purchase prediction", note: "Artificial Intelligence" },
    { code: "8086", href: "#p-asm", r: 46, title: "Password manager in 8086 assembly", note: "Microprocessors" },
    { code: "SAD", href: "#p-lab", r: 55, title: "Lab procurement and vendor management", note: "Systems Analysis and Design" },
    { code: "TS", href: "#p-thesis", r: 49, title: "ThesisSphere", note: "Software Engineering" },
    { code: "PHP", href: "#p-jobs", r: 60, title: "Job portal in PHP and MySQL", note: "Database Systems" }
  ];

  // Place the first disc in the centre and the rest on a ring.
  const ringCount = discs.length - 1;
  discs.forEach((d, i) => {
    if (i === 0) { d.x = C; d.y = C; return; }
    const a = -Math.PI / 2 + ((i - 1) / ringCount) * Math.PI * 2 + 0.2;
    d.x = C + Math.cos(a) * RING;
    d.y = C + Math.sin(a) * RING;
  });

  // Small seeded generator so every visit draws the same irregular zones.
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Real zones are almost round with soft lumps; a few low harmonics give that.
  function zoneShape(d, seed) {
    const rand = rng(seed);
    const h = [
      [3, 0.022 + rand() * 0.012, rand() * 6.28],
      [5, 0.012 + rand() * 0.01, rand() * 6.28],
      [9, 0.006 + rand() * 0.006, rand() * 6.28]
    ];
    const radiusAt = (t) => d.r * (1 + h.reduce((s, [k, a, p]) => s + a * Math.sin(k * t + p), 0));
    const pts = [];
    const steps = 96;
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const r = radiusAt(t);
      pts.push([d.x + Math.cos(t) * r, d.y + Math.sin(t) * r]);
    }
    const path = "M" + pts.map((p) => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L") + "Z";
    return { path, right: radiusAt(0), left: radiusAt(Math.PI) };
  }

  function el(name, attrs, parent) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  const svg = el("svg", { viewBox: "0 0 600 600", role: "presentation" });
  const defs = el("defs", {}, svg);

  const agarGrad = el("radialGradient", { id: "agar", cx: "45%", cy: "40%", r: "65%" }, defs);
  el("stop", { offset: "0", "stop-color": "#C99A4C" }, agarGrad);
  el("stop", { offset: "1", "stop-color": "#A87A35" }, agarGrad);

  const speckle = el("filter", { id: "speckle", x: "0", y: "0", width: "100%", height: "100%" }, defs);
  el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.85", numOctaves: "3", seed: "7" }, speckle);
  el("feColorMatrix", { values: "0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.16  0 0 0 1.6 -0.55" }, speckle);
  el("feComposite", { in2: "SourceGraphic", operator: "in" }, speckle);

  const soften = el("filter", { id: "soften", x: "-10%", y: "-10%", width: "120%", height: "120%" }, defs);
  el("feGaussianBlur", { stdDeviation: "3.5" }, soften);

  const shadowF = el("filter", { id: "shadow", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
  el("feGaussianBlur", { stdDeviation: "14" }, shadowF);

  const clip = el("clipPath", { id: "agar-clip" }, defs);
  el("circle", { cx: C, cy: C, r: AGAR_R }, clip);

  // Lawn mask: white everywhere, black where the antibiotic cleared the bacteria.
  const mask = el("mask", { id: "lawn-mask", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 600, height: 600 }, defs);
  el("rect", { x: 0, y: 0, width: 600, height: 600, fill: "#fff" }, mask);
  const holes = el("g", { filter: "url(#soften)" }, mask);

  // Dish
  el("ellipse", { cx: C + 6, cy: C + 18, rx: 288, ry: 284, fill: "rgba(29,43,42,0.28)", filter: "url(#shadow)" }, svg);
  el("circle", { cx: C, cy: C, r: 294, fill: "#EEF2F1", stroke: "rgba(29,43,42,0.28)", "stroke-width": 1.5 }, svg);
  el("circle", { cx: C, cy: C, r: AGAR_R + 4, fill: "none", stroke: "rgba(255,255,255,0.9)", "stroke-width": 3 }, svg);

  const agar = el("g", { "clip-path": "url(#agar-clip)" }, svg);
  el("circle", { cx: C, cy: C, r: AGAR_R, fill: "url(#agar)" }, agar);
  const lawn = el("g", { mask: "url(#lawn-mask)" }, agar);
  el("circle", { cx: C, cy: C, r: AGAR_R, fill: "#E9D3A1" }, lawn);
  el("circle", { cx: C, cy: C, r: AGAR_R, fill: "#fff", filter: "url(#speckle)", opacity: 0.55 }, lawn);

  // Light catching the lid
  el("path", {
    d: "M 92 168 A 250 250 0 0 1 238 60",
    fill: "none", stroke: "rgba(255,255,255,0.7)", "stroke-width": 7, "stroke-linecap": "round"
  }, svg);

  // The ruler sits under the discs so it never crosses their labels; the readout sits on top.
  const ruler = el("g", { class: "measure" }, svg);
  const mLine = el("line", {}, ruler);
  const mTickA = el("line", {}, ruler);
  const mTickB = el("line", {}, ruler);
  const zones = el("g", {}, svg);
  const readout = el("g", { class: "measure" }, svg);
  const mPill = el("rect", { rx: 4, height: 26 }, readout);
  const mText = el("text", { "text-anchor": "middle", "dominant-baseline": "central" }, readout);

  discs.forEach((d, i) => {
    const shape = zoneShape(d, 101 + i * 37);
    d.shape = shape;
    d.mm = (shape.left + shape.right) / PX_PER_MM;

    el("path", { d: shape.path, fill: "#000" }, holes);

    const link = el("a", {
      href: d.href,
      class: "disc-link",
      "aria-label": d.title + ". " + d.note + ". Zone " + d.mm.toFixed(1) + " millimetres."
    }, zones);
    d.node = link;

    el("path", { d: shape.path, class: "zone-fill" }, link);
    const contour = el("path", { d: shape.path, class: "zone-contour", pathLength: 1 }, link);
    if (!reduceMotion) contour.style.transitionDelay = (250 + i * 140) + "ms";

    // Generous hit area so small discs are easy to tap
    el("circle", { cx: d.x, cy: d.y, r: Math.max(d.r * 0.8, 30), fill: "transparent" }, link);

    const face = el("g", { class: "disc-face" }, link);
    el("circle", { cx: d.x + 1, cy: d.y + 2, r: 17, fill: "rgba(60,40,10,0.22)" }, face);
    el("circle", { class: "disc-ring", cx: d.x, cy: d.y, r: 17, fill: "#FBFBF8", stroke: "rgba(29,43,42,0.25)", "stroke-width": 1 }, face);
    const t = el("text", {
      x: d.x, y: d.y + 0.5,
      "text-anchor": "middle", "dominant-baseline": "central",
      "font-family": "Schibsted Grotesk, Arial, sans-serif",
      "font-size": d.code.length > 4 ? 8 : 9.5,
      "font-weight": 800, fill: "#1D2B2A"
    }, face);
    t.textContent = d.code;

    link.addEventListener("mouseenter", () => activate(d));
    link.addEventListener("focus", () => activate(d));
    link.addEventListener("pointerdown", (e) => { d.lastPointer = e.pointerType; });
    link.addEventListener("click", (e) => {
      // On touch, the first tap measures; the second one follows the link.
      if (d.lastPointer === "touch" && active !== d) {
        e.preventDefault();
        activate(d);
        return;
      }
      flag(d.href);
    });
  });

  host.appendChild(svg);

  let active = null;

  function activate(d) {
    if (active === d) return;
    if (active) active.node.classList.remove("is-active");
    active = d;
    d.node.classList.add("is-active");
    svg.classList.add("plate--engaged");

    const y = d.y;
    const x1 = d.x - d.shape.left;
    const x2 = d.x + d.shape.right;
    set(mLine, { x1, y1: y, x2, y2: y });
    set(mTickA, { x1, y1: y - 7, x2: x1, y2: y + 7 });
    set(mTickB, { x1: x2, y1: y - 7, x2, y2: y + 7 });

    const label = d.mm.toFixed(1) + " mm";
    mText.textContent = label;
    const w = label.length * 8.6 + 16;
    const ly = d.y - d.r - 22;
    set(mPill, { x: d.x - w / 2, y: ly - 13, width: w });
    set(mText, { x: d.x, y: ly });
    ruler.classList.add("is-on");
    readout.classList.add("is-on");

    caption.innerHTML = "<strong></strong><br>";
    caption.querySelector("strong").textContent = d.title;
    caption.appendChild(document.createTextNode(d.note));
  }

  function set(n, attrs) { for (const k in attrs) n.setAttribute(k, attrs[k]); }

  function flag(href) {
    const target = document.querySelector(href);
    if (!target || target.tagName !== "LI") return;
    document.querySelectorAll(".projects li.is-flagged").forEach((li) => li.classList.remove("is-flagged"));
    target.classList.add("is-flagged");
    setTimeout(() => target.classList.remove("is-flagged"), 2400);
  }

  svg.addEventListener("mouseleave", () => activate(discs[0]));

  // The one page-load moment: contours trace in sequence, then the thesis zone is measured.
  const start = () => {
    svg.classList.add("is-traced");
    const wait = reduceMotion ? 0 : 250 + discs.length * 140 + 700;
    setTimeout(() => { if (!active) activate(discs[0]); }, wait);
  };
  requestAnimationFrame(() => requestAnimationFrame(start));
})();
