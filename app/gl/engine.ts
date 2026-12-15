/*
 * The WebGL layer. One fixed canvas sits behind the page and redraws the
 * marked text and pictures, so they can leave echoes of themselves, bend with
 * the scroll and travel between pages. The HTML stays in place underneath for
 * reading, selecting, clicking and screen readers; only its pixels are hidden.
 *
 * Marked elements:
 *   data-gl="media"   an element holding one <img>
 *   data-gl="text"    a block of text (drawn from the browser's own layout)
 *   data-gl="sweep"   text that is revealed left to right
 *   data-gl-hero      on a media element: where a morph from a card lands
 *   a[data-morph]     a link whose picture travels to the next page's hero
 */

const VERT_QUAD = `#version 300 es
in vec2 aPos;
uniform vec2 uRes;
uniform vec4 uRect;      // x, y, w, h in px, from the top left
uniform float uBend;     // scroll speed, px per frame
uniform float uLift;     // px the element still has to rise
out vec2 vUv;
void main() {
  vec2 p = uRect.xy + aPos * uRect.zw;
  // the middle of a picture lags behind its edges while the page moves
  p.y += uBend * sin(aPos.x * 3.14159265) + uLift;
  vUv = aPos;
  gl_Position = vec4(p / uRes * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;

const VERT_MORPH = `#version 300 es
in vec2 aPos;
uniform vec2 uRes;
uniform vec4 uFrom;
uniform vec4 uTo;
uniform vec2 uGrab;      // where the card was clicked, 0..1
uniform float uProgress;
out vec2 vUv;
float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }
void main() {
  // every corner runs its own clock: the point under the hand leaves first
  float late = distance(aPos, uGrab) * 0.4;
  float t = ease(clamp(uProgress * 1.4 - late, 0.0, 1.0));
  vec2 a = uFrom.xy + aPos * uFrom.zw;
  vec2 b = uTo.xy + aPos * uTo.zw;
  vec2 centre = mix(uFrom.xy + 0.5 * uFrom.zw, uTo.xy + 0.5 * uTo.zw, t);
  vec2 p = mix(a, b, t) - centre;
  // it tips over on the way and rights itself on landing
  float turn = sin(t * 3.14159265) * 0.22;
  p = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * p;
  p += centre;
  vUv = aPos;
  gl_Position = vec4(p / uRes * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;

const FRAG_QUAD = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uAlpha;
uniform float uSweep;    // 0..1 for a left-to-right reveal, 2 when not sweeping
uniform vec2 uGrab;      // pointer inside the picture, 0..1
uniform vec2 uSmear;     // how far the pointer drags the picture, in uv
uniform float uAspect;
uniform vec4 uUv;       // the part of the picture that shows: scale xy, offset xy
uniform sampler2D uInk;  // text only: its own blur, high in the middle of each stroke
uniform float uInkAt;   // 0 = nothing drawn yet, 1 = every stroke at full weight
out vec4 color;
void main() {
  vec2 d = (vUv - uGrab) * vec2(uAspect, 1.0);
  float near = smoothstep(0.45, 0.0, length(d));
  vec2 pull = uSmear * near;
  vec2 uv = (vUv - pull) * uUv.xy + uUv.zw;
  vec4 c = texture(uTex, uv);
  // the colours come apart a little where the picture is being dragged
  c.r = texture(uTex, uv - pull * 0.4).r;
  c.b = texture(uTex, uv + pull * 0.4).b;
  float edge = 0.25;
  float shown = 1.0 - smoothstep(uSweep * (1.0 + edge) - edge, uSweep * (1.0 + edge), vUv.x);
  // ink: a stroke starts as a hairline down its middle and swells to full weight
  float at = uInkAt * shown;
  float level = (1.0 - at) - 0.1;
  float ink = smoothstep(level, level + 0.1, texture(uInk, uv).a) * smoothstep(0.0, 0.12, at);
  color = c * uAlpha * ink;
}`;

const VERT_FULL = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG_POST = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D tScene;
uniform sampler2D tPrev;
uniform vec2 uRes;
uniform float uScroll;   // px the page moved this frame
uniform float uDecay;    // how much of the last frame survives
uniform vec2 uPointer;   // px, from the bottom left
uniform vec2 uPointerVel;
uniform float uLens;     // 0 at rest, 1 while the pointer moves fast
out vec4 color;
void main() {
  float aspect = uRes.x / uRes.y;
  // the last frame follows the page only half way, so echoes pull apart
  vec2 uv = vUv - vec2(0.0, uScroll * 0.5 / uRes.y);

  // a lens around the moving pointer: inside it the last frame turns and shrinks
  vec2 pp = uPointer / uRes;
  vec2 d = (uv - pp) * vec2(aspect, 1.0);
  float lens = smoothstep(0.32, 0.0, length(d)) * uLens;
  float a = 0.09 * lens;
  d = mat2(cos(a), sin(a), -sin(a), cos(a)) * d * (1.0 - 0.02 * lens);
  uv = pp + d / vec2(aspect, 1.0);

  vec2 split = uPointerVel / uRes * 0.35 * lens;
  vec4 prev = texture(tPrev, uv);
  prev.r = texture(tPrev, uv + split).r;
  prev.b = texture(tPrev, uv - split).b;
  prev *= step(0.0, uv.y) * step(uv.y, 1.0) * step(0.0, uv.x) * step(uv.x, 1.0);
  // the small constant lets 8-bit echoes reach zero instead of lingering
  prev = max(prev * mix(uDecay, 0.94, lens) - 1.5 / 255.0, 0.0);

  vec4 scene = texture(tScene, vUv);
  color = scene + prev * (1.0 - scene.a);
}`;

const FRAG_COPY = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D tScene;
out vec4 color;
void main() { color = texture(tScene, vUv); }`;

const GRID = 24; // quads per side: enough to bend smoothly
const REVEAL_MS = 1000;
const INK_MS = 1300;
const SWEEP_MS = 2400;
const MORPH_MS = 1400;

type Kind = "media" | "text" | "sweep";

type Uv = [number, number, number, number];

interface Item {
  el: HTMLElement;
  kind: Kind;
  hero: boolean;
  img: HTMLImageElement | null;
  src: string;
  tex: WebGLTexture | null;
  /** text only: a blurred copy, which the ink reveal reads as distance from the stroke's edge */
  ink: WebGLTexture | null;
  /** when the reveal began, or null while it waits to scroll in */
  shownAt: number | null;
  delay: number;
  /** css px of slack around text, so tight line-heights do not clip letters */
  pad: number;
  dim: number;
  dimTo: number;
  smear: [number, number];
  grab: [number, number];
  /** object-position of a cropped picture, 0..1 */
  focus: [number, number] | null;
  dirty: boolean;
}

interface Morph {
  uv: Uv;
  tex: WebGLTexture;
  from: [number, number, number, number];
  grab: [number, number];
  to: Item | null;
  clickedAt: number;
  startedAt: number | null;
}

/** slow, fast, slow: the ink takes its time to start and to settle */
const smooth = (t: number) => {
  const k = Math.min(Math.max(t, 0), 1);
  return k * k * (3 - 2 * k);
};
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 4);

/** Whether this visitor gets the layer at all. Everyone else gets plain HTML. */
export function wantsGl() {
  return (
    sessionStorage.getItem("plain") !== "1" &&
    matchMedia("(hover: hover) and (pointer: fine)").matches &&
    matchMedia("(min-width: 64rem)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !matchMedia("(forced-colors: active)").matches
  );
}

export function startGl(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
  const pen = document.createElement("canvas").getContext("2d");
  const blur = document.createElement("canvas").getContext("2d");
  // text is drawn with the canvas letter-spacing; without it the layout would not match
  if (!gl || !pen || !blur || !("letterSpacing" in pen)) return null;

  const root = document.documentElement;
  let dpr = 1;
  let width = 0;
  let height = 0;
  let items: Item[] = [];
  let morph: Morph | null = null;
  let raf = 0;
  let awake = 0; // frames left to draw before going idle
  let lastScroll = window.scrollY;
  let scrollVel = 0;
  const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, lens: 0 };
  let stopped = false;
  // text to redraw after a hover: once mid-fade, once when the fade has ended
  let hover: { group: Element; at: number[] } | null = null;

  /* ---------- programs ---------- */

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
    return shader;
  };
  const program = (vert: string, frag: string) => {
    const p = gl.createProgram()!;
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vert));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, "aPos");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "program");
    const u: Record<string, WebGLUniformLocation | null> = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i)!.name;
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  };

  let quad: ReturnType<typeof program>;
  let morphProg: ReturnType<typeof program>;
  let post: ReturnType<typeof program>;
  let copy: ReturnType<typeof program>;
  try {
    quad = program(VERT_QUAD, FRAG_QUAD);
    morphProg = program(VERT_MORPH, FRAG_QUAD);
    post = program(VERT_FULL, FRAG_POST);
    copy = program(VERT_FULL, FRAG_COPY);
  } catch {
    return null;
  }

  // one shared grid of triangles, 0..1 on both axes
  const verts: number[] = [];
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++) {
      const x0 = x / GRID, x1 = (x + 1) / GRID, y0 = y / GRID, y1 = (y + 1) / GRID;
      verts.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const emptyVao = gl.createVertexArray();

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  /* ---------- render targets ---------- */

  const makeTexture = () => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const targets = [0, 1, 2].map(() => ({ tex: makeTexture(), fbo: gl.createFramebuffer()! }));
  let history = 1; // index of the target holding the last frame (1 or 2)

  const resize = () => {
    // 1.5 is the point past which more pixels cost frames and show nothing
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    for (const t of targets) {
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    for (const item of items) if (item.kind !== "media") item.dirty = true;
    awake = 120;
  };

  /* ---------- text: the browser lays it out, the canvas copies it ---------- */

  const transform = (text: string, how: string) =>
    how === "lowercase" ? text.toLowerCase() : how === "uppercase" ? text.toUpperCase() : text;

  const drawText = (item: Item) => {
    const box = item.el.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return;
    const c = pen.canvas;
    const PAD = item.pad;
    c.width = Math.ceil((box.width + PAD * 2) * dpr);
    c.height = Math.ceil((box.height + PAD * 2) * dpr);
    pen.setTransform(dpr, 0, 0, dpr, (PAD - box.left) * dpr, (PAD - box.top) * dpr);
    pen.textBaseline = "alphabetic";

    const walker = document.createTreeWalker(item.el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
      const parent = node.parentElement;
      if (!parent || !node.data.trim()) continue;
      const style = getComputedStyle(parent);
      if (style.visibility === "hidden" || style.display === "none") continue;

      // opacity does not inherit, so multiply it up to the block
      let alpha = 1;
      for (let e: HTMLElement | null = parent; e; e = e === item.el ? null : e.parentElement)
        alpha *= Number(getComputedStyle(e).opacity);

      pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      pen.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
      pen.fillStyle = style.color;
      pen.globalAlpha = alpha;
      const probe = pen.measureText("x");
      const ascent = probe.fontBoundingBoxAscent;
      const line = ascent + probe.fontBoundingBoxDescent;

      // one word at a time: each sits exactly where the browser wrapped it
      // (a hyphen ends a piece, because a line may break after it)
      for (const word of node.data.matchAll(/[^\s-]*-|[^\s-]+/g)) {
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        const at = range.getClientRects()[0];
        if (!at) continue;
        pen.fillText(transform(word[0], style.textTransform), at.left, at.top + (at.height - line) / 2 + ascent);
      }
    }

    item.tex ??= makeTexture();
    gl.bindTexture(gl.TEXTURE_2D, item.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);

    // the same text, blurred by about half a stroke
    const soft = blur.canvas;
    soft.width = c.width;
    soft.height = c.height;
    blur.filter = `blur(${Math.max(0.6, parseFloat(getComputedStyle(item.el).fontSize) * 0.045 * dpr)}px)`;
    blur.drawImage(c, 0, 0);
    item.ink ??= makeTexture();
    gl.bindTexture(gl.TEXTURE_2D, item.ink);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, soft);
    item.dirty = false;
  };

  // decoded off the main thread, so a picture arriving never stalls the scroll
  const loadImage = (item: Item) => {
    const img = item.img;
    if (!img || !img.complete || !img.naturalWidth) return;
    const src = img.currentSrc;
    item.src = src; // claimed now, so the next frame does not start it again
    item.dirty = false;
    createImageBitmap(img, { premultiplyAlpha: "premultiply" })
      .then((bitmap) => {
        if (stopped || !items.includes(item)) return bitmap.close();
        item.tex ??= makeTexture();
        gl.bindTexture(gl.TEXTURE_2D, item.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
        bitmap.close();
        const fit = getComputedStyle(img);
        const [fx, fy] = fit.objectPosition.split(" ").map((v) => parseFloat(v) / 100);
        item.focus = fit.objectFit === "cover" ? [fx || 0, fy || 0] : null;
        awake = Math.max(awake, 60);
      })
      // a picture the canvas may not read stays as plain HTML
      .catch(() => item.el.classList.remove("gl-media"));
  };

  /* ---------- finding what to draw ---------- */

  const scan = () => {
    const found = [...document.querySelectorAll<HTMLElement>("[data-gl]")];
    for (const item of items)
      if (!found.includes(item.el)) {
        if (item.tex && item.tex !== morph?.tex) gl.deleteTexture(item.tex);
        if (item.ink) gl.deleteTexture(item.ink);
      }
    const firstScan = items.length === 0;
    items = found.map((el) => {
      const known = items.find((i) => i.el === el);
      if (known) return known;
      const kind = (el.dataset.gl as Kind) || "text";
      const order = Number(getComputedStyle(el).getPropertyValue("--i")) || 0;
      el.classList.add(kind === "media" ? "gl-media" : "gl-text");
      return {
        el,
        kind,
        hero: el.hasAttribute("data-gl-hero"),
        img: kind === "media" ? el.querySelector("img") : null,
        src: "",
        tex: null,
        ink: null,
        shownAt: null,
        // on a fresh page the opening plays in order; later pages just arrive
        delay: order * (firstScan ? 80 : 30),
        pad: Math.ceil(parseFloat(getComputedStyle(el).fontSize) * 0.4) + 4,
        dim: 1,
        dimTo: 1,
        smear: [0, 0],
        grab: [0.5, 0.5],
        focus: null,
        dirty: true,
      } satisfies Item;
    });
    if (morph && !morph.to) {
      const hero = items.find((i) => i.hero);
      if (hero) {
        morph.to = hero;
        morph.startedAt = performance.now();
      }
    }
    lastScroll = window.scrollY;
    awake = 240;
  };

  /* ---------- one frame ---------- */

  // which part of the picture an `object-fit: cover` box shows
  const uvOf = (item: Item, w: number, h: number): Uv => {
    const img = item.img;
    if (!img || !item.focus) return [1, 1, 0, 0];
    const k = w / h / (img.naturalWidth / img.naturalHeight);
    return k < 1 ? [k, 1, (1 - k) * item.focus[0], 0] : [1, 1 / k, 0, (1 - 1 / k) * item.focus[1]];
  };

  const rectOf = (item: Item): [number, number, number, number] => {
    const r = item.el.getBoundingClientRect();
    if (item.kind === "media") return [r.left, r.top, r.width, r.height];
    // text is snapped to whole device pixels so it stays crisp
    const snap = (v: number) => Math.round(v * dpr) / dpr;
    return [snap(r.left - item.pad), snap(r.top - item.pad), r.width + item.pad * 2, r.height + item.pad * 2];
  };

  const frame = (now: number) => {
    if (stopped) return;
    raf = requestAnimationFrame(frame);

    const scroll = window.scrollY;
    const moved = scroll - lastScroll;
    lastScroll = scroll;
    scrollVel += (Math.max(-60, Math.min(60, moved)) - scrollVel) * 0.3;
    pointer.vx *= 0.82;
    pointer.vy *= 0.82;
    const speed = Math.hypot(pointer.vx, pointer.vy);
    pointer.lens += (Math.min(speed / 18, 1) - pointer.lens) * 0.12;
    if (Math.abs(moved) > 0.01 || speed > 0.05) awake = Math.max(awake, 90);

    if (hover && now >= hover.at[0]) {
      hover.at.shift();
      for (const item of items) {
        if (!hover.group.contains(item.el)) continue;
        if (item.kind === "media") {
          const link = item.el.closest("a");
          item.dimTo = link ? Number(getComputedStyle(link).opacity) : 1;
        } else item.dirty = true;
      }
      awake = Math.max(awake, 30);
      if (!hover.at.length) hover = null;
    }

    // late pictures, and pictures that swapped to a sharper file
    for (const item of items) {
      if (item.kind === "media") {
        if (item.img && (item.dirty || item.img.currentSrc !== item.src)) loadImage(item);
      } else if (item.dirty) drawText(item);
    }

    if (awake <= 0) return;
    awake--;

    gl.viewport(0, 0, canvas.width, canvas.height);
    const scene = targets[0];
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fbo);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindVertexArray(vao);

    gl.useProgram(quad.p);
    gl.uniform2f(quad.u.uRes, width, height);
    gl.uniform1i(quad.u.uTex, 0);
    gl.uniform1i(quad.u.uInk, 2);
    for (const item of items) {
      if (!item.tex) continue;
      const [x, y, w, h] = rectOf(item);
      if (y > height + 200 || y + h < -200 || w < 1) continue;
      // the landing spot stays empty until the travelling picture arrives
      if (item.hero && morph?.to === item) continue;

      if (item.shownAt === null && y < height * 0.94) item.shownAt = now + item.delay;
      if (item.shownAt === null) continue;
      const age = now - item.shownAt;
      const shown = easeOut(age / REVEAL_MS);
      const sweeping = item.kind === "sweep";
      const picture = item.kind === "media";
      if (age < (sweeping ? SWEEP_MS : INK_MS)) awake = Math.max(awake, 60);

      item.dim += (item.dimTo - item.dim) * 0.2;
      const inside = pointer.x >= x && pointer.x <= x + w && pointer.y >= y && pointer.y <= y + h;
      if (item.kind === "media") {
        if (inside) item.grab = [(pointer.x - x) / w, (pointer.y - y) / h];
        const tx = inside ? (pointer.vx / w) * 2.2 : 0;
        const ty = inside ? (pointer.vy / h) * 2.2 : 0;
        item.smear[0] += (tx - item.smear[0]) * 0.12;
        item.smear[1] += (ty - item.smear[1]) * 0.12;
      }

      gl.uniform4f(quad.u.uRect, x, y, w, h);
      gl.uniform1f(quad.u.uBend, item.kind === "media" ? scrollVel * 1.1 : 0);
      // pictures rise into place; text is inked in where it stands
      gl.uniform1f(quad.u.uLift, picture ? (1 - shown) * 70 : 0);
      gl.uniform1f(quad.u.uAlpha, (picture ? shown : 1) * item.dim);
      gl.uniform1f(quad.u.uInkAt, picture || sweeping ? 1 : smooth(age / INK_MS));
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, item.ink ?? item.tex);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1f(quad.u.uSweep, sweeping ? smooth(age / SWEEP_MS) : 2);
      gl.uniform2f(quad.u.uGrab, item.grab[0], item.grab[1]);
      gl.uniform2f(quad.u.uSmear, item.smear[0], item.smear[1]);
      gl.uniform1f(quad.u.uAspect, w / h);
      gl.uniform4f(quad.u.uUv, ...uvOf(item, w, h));
      gl.bindTexture(gl.TEXTURE_2D, item.tex);
      gl.drawArrays(gl.TRIANGLES, 0, GRID * GRID * 6);
    }

    if (morph) {
      awake = Math.max(awake, 60);
      const to = morph.to;
      const progress = morph.startedAt === null ? 0 : (now - morph.startedAt) / MORPH_MS;
      // done once it has landed and the hero has its own picture, or the page never came
      if ((to && progress >= 1 && to.tex) || (!to && now - morph.clickedAt > 2500)) {
        if (!items.some((i) => i.tex === morph!.tex)) gl.deleteTexture(morph.tex);
        if (to) to.shownAt = now - REVEAL_MS;
        morph = null;
      } else {
        const target = to ? rectOf(to) : morph.from;
        gl.useProgram(morphProg.p);
        gl.uniform2f(morphProg.u.uRes, width, height);
        gl.uniform1i(morphProg.u.uTex, 0);
        gl.uniform4f(morphProg.u.uFrom, ...morph.from);
        gl.uniform4f(morphProg.u.uTo, ...target);
        gl.uniform2f(morphProg.u.uGrab, morph.grab[0], morph.grab[1]);
        gl.uniform1f(morphProg.u.uProgress, Math.min(progress, 1));
        gl.uniform1f(morphProg.u.uAlpha, 1);
        gl.uniform1f(morphProg.u.uSweep, 2);
        gl.uniform1i(morphProg.u.uInk, 2);
        gl.uniform1f(morphProg.u.uInkAt, 1);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, morph.tex);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform2f(morphProg.u.uSmear, 0, 0);
        gl.uniform1f(morphProg.u.uAspect, 1);
        // the crop opens up as the picture travels
        const end = to ? uvOf(to, target[2], target[3]) : morph.uv;
        const k = easeOut(progress);
        gl.uniform4f(morphProg.u.uUv, ...(morph.uv.map((v, n) => v + (end[n] - v) * k) as Uv));
        gl.bindTexture(gl.TEXTURE_2D, morph.tex);
        gl.drawArrays(gl.TRIANGLES, 0, GRID * GRID * 6);
      }
    }

    // mix the scene with what was on screen last frame
    const prev = targets[history];
    const next = targets[history === 1 ? 2 : 1];
    gl.bindVertexArray(emptyVao);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, next.fbo);
    gl.useProgram(post.p);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, prev.tex);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, scene.tex);
    gl.uniform1i(post.u.tScene, 0);
    gl.uniform1i(post.u.tPrev, 1);
    gl.uniform2f(post.u.uRes, canvas.width, canvas.height);
    gl.uniform1f(post.u.uScroll, -moved * dpr);
    gl.uniform1f(post.u.uDecay, 0.35 + 0.55 * Math.min(Math.abs(scrollVel) / 25, 1));
    gl.uniform2f(post.u.uPointer, pointer.x * dpr, (height - pointer.y) * dpr);
    gl.uniform2f(post.u.uPointerVel, pointer.vx * dpr, -pointer.vy * dpr);
    gl.uniform1f(post.u.uLens, pointer.lens);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(copy.p);
    gl.bindTexture(gl.TEXTURE_2D, next.tex);
    gl.uniform1i(copy.u.tScene, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    history = history === 1 ? 2 : 1;
  };

  /* ---------- events ---------- */

  const onPointer = (e: PointerEvent) => {
    if (pointer.x > -9000) {
      pointer.vx += (e.clientX - pointer.x) * 0.5;
      pointer.vy += (e.clientY - pointer.y) * 0.5;
    }
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    awake = Math.max(awake, 90);
  };

  // hovering a link dims its neighbours in CSS; follow the fade for a moment
  const onHover = (e: MouseEvent) => {
    const group = (e.target as Element | null)?.closest?.("[data-links]");
    if (!group) return;
    const now = performance.now();
    hover = { group, at: [now + 90, now + 260] };
    awake = Math.max(awake, 60);
  };

  // a card remembers its picture and where it was grabbed, then lets the link go
  const onClick = (e: MouseEvent) => {
    const link = (e.target as Element | null)?.closest?.("a[data-morph]");
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const item = items.find((i) => i.kind === "media" && link.contains(i.el));
    if (!item?.tex) return;
    const from = rectOf(item);
    morph = {
      uv: uvOf(item, from[2], from[3]),
      tex: item.tex,
      from,
      grab: [(e.clientX - from[0]) / from[2], (e.clientY - from[1]) / from[3]],
      to: null,
      clickedAt: performance.now(),
      startedAt: null,
    };
  };

  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  };

  // a theme change recolours the text
  const themeWatch = new MutationObserver(() => {
    for (const item of items) if (item.kind !== "media") item.dirty = true;
    awake = 120;
  });
  themeWatch.observe(root, { attributes: true, attributeFilter: ["class"] });

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    themeWatch.disconnect();
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("mouseover", onHover);
    document.removeEventListener("mouseout", onHover);
    document.removeEventListener("click", onClick, true);
    for (const item of items) item.el.classList.remove("gl-media", "gl-text");
    root.classList.remove("gl", "gl-pending");
  };

  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("resize", onResize);
  document.addEventListener("mouseover", onHover);
  document.addEventListener("mouseout", onHover);
  document.addEventListener("click", onClick, true);
  // if the graphics context dies, hand the page back to plain HTML
  canvas.addEventListener("webglcontextlost", stop);

  resize();
  root.classList.add("gl");
  root.classList.remove("gl-pending");
  scan();
  raf = requestAnimationFrame(frame);

  return { scan, stop };
}
