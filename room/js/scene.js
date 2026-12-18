// Draws the isometric room as SVG, all in code (no image files except your character).
// Coordinates: x runs along the right-hand floor edge, y along the left-hand one, z is height.
// The back corner of the room is (0,0). Everything is placed with P(x, y, z).

export const S = 40;                 // size of one unit in pixels
const C = Math.sqrt(3) / 2;
const OX = 500, OY = 330;            // where the back corner sits in the 1000x780 picture
const INK = "#1a1030";
const ST = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

const P = (x, y, z = 0) => [OX + (x - y) * C * S, OY + (x + y) * 0.5 * S - z * S];
const pts = (arr) => arr.map((p) => P(...p).map((n) => n.toFixed(1)).join(",")).join(" ");
const poly = (arr, fill, extra = ST) => `<polygon points="${pts(arr)}" fill="${fill}" ${extra}/>`;

// A 3D block. Colours: { top, left, right }  (left = the face looking down-left, right = down-right)
function box(x, y, z, w, d, h, c, extra = ST) {
  return (
    poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], c.left, extra) +
    poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], c.right, extra) +
    poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], c.top, extra)
  );
}

// Flat drawing on a wall or a box face. Inside, "u" runs along the wall and "v" goes up.
const planeY = (y0) => `matrix(${C * S} ${0.5 * S} 0 ${-S} ${OX - y0 * C * S} ${OY + y0 * 0.5 * S})`; // faces down-left (u = x)
const planeX = (x0) => `matrix(${-C * S} ${0.5 * S} 0 ${-S} ${OX + x0 * C * S} ${OY + x0 * 0.5 * S})`; // faces down-right (u = y)
const NS = `vector-effect="non-scaling-stroke"`;

const WOOD = { top: "#c58a54", left: "#a06b3f", right: "#82552f" };
const WOOD_D = { top: "#8a5f3c", left: "#6f4a2d", right: "#573a22" };
const DARK = { top: "#4a4663", left: "#35324b", right: "#2a273c" };
const PINK = { top: "#ee73a8", left: "#c9498a", right: "#a73a72" };

// small deterministic random numbers so the books look the same every time
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ------------------------------------------------------------------ plant */
export function plantArt(stage) {
  const leaf = (ang, sc, fill) =>
    `<path transform="rotate(${ang}) scale(${sc})" d="M0,0 C-11,-12 -12,-30 0,-44 C12,-30 11,-12 0,0 Z" fill="${fill}" ${ST}/>`;
  const greens = ["#3f9d63", "#52b873", "#2f8452"];
  const sets = [
    [],
    [[-28, 0.55], [28, 0.55]],
    [[-50, 0.7], [-18, 0.85], [18, 0.85], [50, 0.7]],
    [[-62, 0.75], [-38, 0.95], [-12, 1.1], [12, 1.1], [38, 0.95], [62, 0.75]],
    [[-70, 0.8], [-48, 1.0], [-24, 1.15], [0, 1.2], [24, 1.15], [48, 1.0], [70, 0.8]],
    [[-78, 0.85], [-58, 1.05], [-36, 1.2], [-14, 1.3], [14, 1.3], [36, 1.2], [58, 1.05], [78, 0.85]],
  ][stage];
  let out = stage === 0
    ? `<ellipse cx="0" cy="-2" rx="14" ry="5" fill="#4b2f20" ${ST}/><circle cx="0" cy="-7" r="3" fill="#7bd88f" ${ST}/>`
    : `<path d="M0,0 L0,-${14 + stage * 7}" stroke="#2f8452" stroke-width="5" stroke-linecap="round"/>`;
  out += sets.map(([a, s], i) => leaf(a, s, greens[i % 3])).join("");
  const flower = (x, y, r, color) =>
    `<g transform="translate(${x} ${y})">` +
    [0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos((a * Math.PI) / 180) * r).toFixed(1)}" cy="${(Math.sin((a * Math.PI) / 180) * r).toFixed(1)}" r="${(r * 0.75).toFixed(1)}" fill="${color}" ${ST}/>`).join("") +
    `<circle r="${(r * 0.55).toFixed(1)}" fill="#ffd27a" ${ST}/></g>`;
  if (stage >= 4) out += flower(0, -62, 7, "#ee73a8");
  if (stage >= 5) out += flower(-30, -48, 6, "#c9a0ff") + flower(30, -50, 6, "#ffb36b");
  return out;
}

/* ------------------------------------------------------------------ scene */
export function buildScene(container, { photoUrl, plantStageNow }) {
  seed = 7;
  const parts = [];

  /* --- defs --- */
  parts.push(`
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171a4a"/><stop offset="1" stop-color="#4c2d8c"/></linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#48d6e8"/><stop offset="1" stop-color="#3a7bd5"/></linearGradient>
    <radialGradient id="moonGlow"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
    <linearGradient id="fadeBottom" x1="0" y1="0" x2="0" y2="1"><stop offset="0.78" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
    <mask id="charMask" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fadeBottom)"/></mask>
    <filter id="neon" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>`);

  /* --- room shell --- */
  const floorTop = [[0, 0, 0], [10, 0, 0], [10, 10, 0], [0, 10, 0]];
  parts.push(poly([[0, 10, 0], [10, 10, 0], [10, 10, -0.6], [0, 10, -0.6]], "#241743")); // floor edge
  parts.push(poly([[10, 0, 0], [10, 10, 0], [10, 10, -0.6], [10, 0, -0.6]], "#1b1135"));
  parts.push(poly(floorTop, "#3b2a6c"));
  for (let k = 1; k < 10; k++) parts.push(`<polyline points="${pts([[0, k, 0], [10, k, 0]])}" stroke="rgba(255,255,255,.06)" fill="none"/>`);
  for (let k = 1; k < 5; k++) parts.push(`<polyline points="${pts([[k * 2, 0, 0], [k * 2, 10, 0]])}" stroke="rgba(255,255,255,.035)" fill="none"/>`);

  parts.push(poly([[0, 0, 0], [0, 10, 0], [0, 10, 7], [0, 0, 7]], "#5b3f93"));   // left wall
  parts.push(poly([[0, 0, 0], [10, 0, 0], [10, 0, 7], [0, 0, 7]], "#6c50a6"));   // right wall
  // wall thickness (drawn outward)
  parts.push(poly([[0, -0.4, 7], [10, -0.4, 7], [10, 0, 7], [0, 0, 7]], "#9a80d4"));
  parts.push(poly([[10, -0.4, 0], [10, 0, 0], [10, 0, 7], [10, -0.4, 7]], "#43307a"));
  parts.push(poly([[-0.4, 0, 7], [0, 0, 7], [0, 10, 7], [-0.4, 10, 7]], "#9a80d4"));
  parts.push(poly([[-0.4, 10, 0], [0, 10, 0], [0, 10, 7], [-0.4, 10, 7]], "#43307a"));
  // baseboards
  parts.push(poly([[0, 0, 0], [0, 10, 0], [0, 10, 0.45], [0, 0, 0.45]], "#3a2766", `stroke="${INK}" stroke-width="1"`));
  parts.push(poly([[0, 0, 0], [10, 0, 0], [10, 0, 0.45], [0, 0, 0.45]], "#46307a", `stroke="${INK}" stroke-width="1"`));

  /* --- right wall: window + curtains --- */
  parts.push(`<g transform="${planeY(0)}">
    <rect x="3.0" y="2.35" width="4.0" height="3.5" fill="#d9c8f5" ${ST} ${NS}/>
    <rect x="3.3" y="2.6" width="3.4" height="3.0" fill="url(#sky)" stroke="${INK}" stroke-width="1.4" ${NS}/>
    <g class="stars">${Array.from({ length: 16 }, (_, i) => `<circle class="tw" style="animation-delay:${(i * 0.37).toFixed(2)}s" cx="${(3.45 + rnd() * 3.1).toFixed(2)}" cy="${(2.75 + rnd() * 2.7).toFixed(2)}" r="${(0.025 + rnd() * 0.03).toFixed(3)}" fill="#fff"/>`).join("")}</g>
    <circle cx="5.7" cy="4.7" r="0.85" fill="url(#moonGlow)"/>
    <path d="M5.7,4.15 A0.55,0.55 0 1 0 5.7,5.25 A0.42,0.42 0 1 1 5.7,4.15 Z" fill="#fff3c4"/>
    <line x1="5.0" y1="2.6" x2="5.0" y2="5.6" stroke="#d9c8f5" stroke-width="2" ${NS}/>
    <line x1="3.3" y1="4.1" x2="6.7" y2="4.1" stroke="#d9c8f5" stroke-width="2" ${NS}/>
    <rect x="2.55" y="2.2" width="0.85" height="3.9" rx="0.1" fill="#d6578f" ${ST} ${NS}/>
    <rect x="6.6" y="2.2" width="0.85" height="3.9" rx="0.1" fill="#d6578f" ${ST} ${NS}/>
    <line x1="2.35" y1="6.15" x2="7.65" y2="6.15" stroke="#c9b6ee" stroke-width="3" stroke-linecap="round" ${NS}/>
  </g>`);
  parts.push(box(2.85, 0, 2.2, 4.3, 0.45, 0.16, { top: "#d9c8f5", left: "#a894d0", right: "#8a77b8" })); // sill

  /* --- left wall: neon moon, pin board, calendar --- */
  parts.push(`<g transform="${planeX(0)}" class="neon">
    <path d="M2.2,4.2 A0.75,0.75 0 1 0 2.2,5.7 A0.58,0.58 0 1 1 2.2,4.2 Z" fill="none" stroke="#ff9ad0" stroke-width="3.2" stroke-linecap="round" filter="url(#neon)" ${NS}/>
  </g>`);

  const pin = (u, v, col, w = 0.55, hh = 0.55, rot = 0) =>
    `<g transform="rotate(${rot} ${u} ${v})"><rect x="${u - w / 2}" y="${v - hh / 2}" width="${w}" height="${hh}" fill="${col}" stroke="${INK}" stroke-width="1" ${NS}/><circle cx="${u}" cy="${v + hh / 2 - 0.08}" r="0.05" fill="#e8413c"/></g>`;
  parts.push(`<g class="obj" data-id="pinboard" tabindex="0" role="button" aria-label="Pin board"><g transform="${planeX(0)}">
    <rect x="3.3" y="3.5" width="3.3" height="2.5" fill="#b9814f" ${ST} ${NS}/>
    <rect x="3.45" y="3.65" width="3.0" height="2.2" fill="#d29a64" stroke="${INK}" stroke-width="1" ${NS}/>
    ${pin(3.95, 5.05, "#ffe28a", 0.6, 0.6, -6)}${pin(4.75, 4.45, "#ffb3d1", 0.55, 0.7, 5)}${pin(5.6, 5.1, "#a8e0ff", 0.65, 0.5, -3)}${pin(6.0, 4.1, "#c9f0b0", 0.5, 0.5, 8)}${pin(4.3, 4.0, "#fff", 0.7, 0.4, 2)}
  </g></g>`);

  let cal = "";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++)
    cal += `<rect x="${(7.15 + c * 0.235).toFixed(3)}" y="${(3.7 + r * 0.33).toFixed(3)}" width="0.17" height="0.22" fill="${r === 1 && c === 3 ? "#e08a3c" : "#e7dcc3"}" stroke="${INK}" stroke-width=".6" ${NS}/>`;
  parts.push(`<g class="obj" data-id="calendar" tabindex="0" role="button" aria-label="Wall calendar"><g transform="${planeX(0)}">
    <rect x="7.0" y="3.45" width="1.95" height="2.2" fill="#f6f0e4" ${ST} ${NS}/>
    <rect x="7.0" y="5.1" width="1.95" height="0.55" fill="#d6578f" ${ST} ${NS}/>
    <circle cx="7.4" cy="5.65" r="0.05" fill="${INK}"/><circle cx="8.55" cy="5.65" r="0.05" fill="${INK}"/>
    ${cal}
  </g></g>`);

  /* --- fairy lights --- */
  const lights = [];
  const bulb = ["#ffd27a", "#ff9ad0", "#8fe0ff", "#b6f09c"];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, sag = 0.32 * Math.sin(Math.PI * t);
    const [bx, by] = P(0.3 + t * 9.4, 0.05, 6.5 - sag);
    lights.push(`<circle class="tw" style="animation-delay:${(i * 0.21).toFixed(2)}s" cx="${bx.toFixed(1)}" cy="${(by + 5).toFixed(1)}" r="3.6" fill="${bulb[i % 4]}"/>`);
  }
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, sag = 0.32 * Math.sin(Math.PI * t);
    const [bx, by] = P(0.05, 0.3 + t * 9.4, 6.5 - sag);
    lights.push(`<circle class="tw" style="animation-delay:${(i * 0.27 + 0.1).toFixed(2)}s" cx="${bx.toFixed(1)}" cy="${(by + 5).toFixed(1)}" r="3.6" fill="${bulb[(i + 2) % 4]}"/>`);
  }
  parts.push(`<g>${lights.join("")}</g>`);

  /* --- floor: window light + rug --- */
  parts.push(poly([[3.2, 0.4, 0], [6.8, 0.4, 0], [8.8, 4.6, 0], [5.0, 4.6, 0]], "rgba(150,170,255,.13)", ""));
  parts.push(poly([[3.2, 4.8, 0], [8.4, 4.8, 0], [8.4, 8.6, 0], [3.2, 8.6, 0]], "#7b46a0"));
  parts.push(poly([[3.5, 5.1, 0], [8.1, 5.1, 0], [8.1, 8.3, 0], [3.5, 8.3, 0]], "none", `stroke="#f2a6cf" stroke-width="1.6" stroke-dasharray="5 4"`));

  /* --- desk, computer, notebook, mug --- */
  parts.push(`<g data-order="1">`);
  parts.push(box(0.1, 1.2, 0, 2.0, 0.3, 1.85, WOOD_D));
  parts.push(box(0.1, 4.9, 0, 2.0, 1.3, 1.85, WOOD));
  parts.push(`<g transform="${planeX(2.1)}">${[0, 1, 2].map((i) => `<rect x="5.0" y="${(0.12 + i * 0.58).toFixed(2)}" width="1.1" height="0.5" fill="#b97d4a" stroke="${INK}" stroke-width="1" ${NS}/><rect x="5.45" y="${(0.32 + i * 0.58).toFixed(2)}" width="0.2" height="0.07" fill="#ffd27a"/>`).join("")}</g>`);
  parts.push(box(0, 1.2, 1.85, 2.3, 5.0, 0.35, WOOD));

  parts.push(`<g class="obj" data-id="computer" tabindex="0" role="button" aria-label="Computer">`);
  parts.push(box(0.5, 3.0, 2.2, 0.7, 0.8, 0.12, DARK));
  parts.push(box(0.65, 3.3, 2.32, 0.2, 0.2, 0.5, DARK));
  parts.push(box(0.55, 2.1, 2.8, 0.3, 2.4, 1.65, { top: "#4a4663", left: "#35324b", right: "url(#screen)" }));
  parts.push(`<g transform="${planeX(0.85)}" class="code">
    <rect x="2.3" y="3.75" width="1.1" height="0.08" fill="#fff" opacity=".85"/><rect x="2.5" y="3.55" width="1.5" height="0.08" fill="#ffd27a" opacity=".9"/>
    <rect x="2.5" y="3.35" width="0.9" height="0.08" fill="#fff" opacity=".85"/><rect x="2.3" y="3.15" width="1.8" height="0.08" fill="#d6ffb0" opacity=".9"/>
    <rect x="2.5" y="2.95" width="1.2" height="0.08" fill="#fff" opacity=".85"/><rect x="2.3" y="2.75" width="0.7" height="0.08" fill="#ffd27a" opacity=".9"/>
  </g>`);
  parts.push(box(1.25, 2.7, 2.2, 0.7, 1.5, 0.07, { top: "#d8d4ea", left: "#aaa6c4", right: "#8e8aa9" }));
  parts.push(`</g>`);

  parts.push(`<g class="obj" data-id="notebook" tabindex="0" role="button" aria-label="Notebook">`);
  parts.push(box(1.2, 4.35, 2.2, 0.85, 0.7, 0.14, PINK));
  parts.push(poly([[1.2, 5.05, 2.34], [2.05, 5.05, 2.34], [2.05, 5.05, 2.22], [1.2, 5.05, 2.22]], "#f6ecd0", `stroke="${INK}" stroke-width="1"`));
  parts.push(`</g>`);

  parts.push(`<g class="obj" data-id="mug" tabindex="0" role="button" aria-label="Mug">`);
  parts.push(box(1.5, 5.45, 2.2, 0.4, 0.4, 0.45, { top: "#5a3a28", left: "#d8cdb8", right: "#bfb39a" }));
  const [sx, sy] = P(1.7, 5.65, 2.7);
  parts.push(`<path class="steam" d="M${sx},${sy} q-6,-8 0,-15 q6,-8 0,-15" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2.4" stroke-linecap="round"/>`);
  parts.push(`<path class="steam s2" d="M${sx + 7},${sy + 2} q-6,-8 0,-14 q6,-8 0,-14" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-linecap="round"/>`);
  parts.push(`</g>`);
  parts.push(`</g>`);

  /* --- telescope --- */
  {
    const T = P(4.6, 1.5, 2.0);
    const legs = [P(4.0, 0.9, 0), P(5.2, 0.9, 0), P(4.6, 2.3, 0)];
    const A = P(4.95, 1.95, 1.95), B = P(3.95, 0.6, 3.45);
    parts.push(`<g class="obj" data-id="telescope" tabindex="0" role="button" aria-label="Telescope">
      ${legs.map((l) => `<line x1="${T[0]}" y1="${T[1]}" x2="${l[0]}" y2="${l[1]}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><line x1="${T[0]}" y1="${T[1]}" x2="${l[0]}" y2="${l[1]}" stroke="#d6c3a0" stroke-width="3.6" stroke-linecap="round"/>`).join("")}
      <line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${INK}" stroke-width="19" stroke-linecap="round"/>
      <line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#efe8fa" stroke-width="14" stroke-linecap="round"/>
      <line x1="${(A[0] * 0.55 + B[0] * 0.45).toFixed(1)}" y1="${(A[1] * 0.55 + B[1] * 0.45).toFixed(1)}" x2="${(A[0] * 0.2 + B[0] * 0.8).toFixed(1)}" y2="${(A[1] * 0.2 + B[1] * 0.8).toFixed(1)}" stroke="#e26aa0" stroke-width="14" stroke-linecap="round"/>
      <circle cx="${B[0]}" cy="${B[1]}" r="6.5" fill="#8fb8ff" stroke="${INK}" stroke-width="1.6"/>
    </g>`);
  }

  /* --- chair + character --- */
  parts.push(box(3.2, 3.6, 0, 1.0, 1.0, 0.12, DARK));
  parts.push(box(3.6, 4.0, 0.12, 0.2, 0.2, 1.2, { top: "#5a5678", left: "#403d5a", right: "#34314a" }));
  parts.push(box(2.95, 3.45, 1.55, 0.22, 1.3, 1.5, PINK));
  const [cx, cy] = P(3.7, 4.1, 1.55);
  const CH = 205, CW = CH; // the picture is square
  parts.push(`<g class="obj char" data-id="character" tabindex="0" role="button" aria-label="Your character">
    <rect x="${(cx - 0.2 * CW).toFixed(1)}" y="${(cy - CH * 0.74).toFixed(1)}" width="${(0.4 * CW).toFixed(1)}" height="${(CH * 0.7).toFixed(1)}" fill="rgba(0,0,0,0)"/>
    <g class="bob" pointer-events="none"><image href="${photoUrl}" x="${(cx - 0.453 * CW).toFixed(1)}" y="${(cy - CH + 4).toFixed(1)}" width="${CW}" height="${CH}" mask="url(#charMask)" preserveAspectRatio="xMidYMax meet"/></g>
  </g>`);
  parts.push(box(3.05, 3.35, 1.25, 1.4, 1.5, 0.3, PINK));

  /* --- bookshelf (+ radio) --- */
  parts.push(`<g class="obj" data-id="bookshelf" tabindex="0" role="button" aria-label="Bookshelf">`);
  parts.push(box(6.2, 0, 0, 3.2, 1.1, 5.5, { top: "#7d5c47", left: "#5d4333", right: "#46311f" }));
  let shelf = "";
  const rows = [[0.3, 1.4], [1.6, 2.7], [2.9, 4.0], [4.2, 5.3]];
  const bookColors = ["#e26aa0", "#e08a3c", "#8fb8ff", "#7bd88f", "#c9a0ff", "#ffd27a", "#ee6055"];
  rows.forEach(([v0, v1], r) => {
    shelf += `<rect x="6.4" y="${v0}" width="2.8" height="${(v1 - v0).toFixed(2)}" fill="#2e2038" stroke="${INK}" stroke-width="1" ${NS}/>`;
    let u = 6.5;
    while (u < 9.0) {
      const w = 0.16 + rnd() * 0.14, hh = (v1 - v0) * (0.62 + rnd() * 0.3);
      if (r === 3 && u > 7.0 && u < 8.4) { u += 0.4; continue; }
      shelf += `<rect x="${u.toFixed(2)}" y="${v0.toFixed(2)}" width="${w.toFixed(2)}" height="${hh.toFixed(2)}" fill="${bookColors[Math.floor(rnd() * bookColors.length)]}" stroke="${INK}" stroke-width=".8" ${NS}/>`;
      u += w + 0.02;
    }
  });
  parts.push(`<g transform="${planeY(1.1)}">${shelf}</g>`);
  parts.push(`</g>`);

  parts.push(`<g class="obj" data-id="radio" tabindex="0" role="button" aria-label="Radio">`);
  parts.push(box(7.0, 0.15, 5.5, 1.3, 0.7, 0.75, { top: "#e3d4b3", left: "#c1b18f", right: "#a39373" }));
  parts.push(`<g transform="${planeY(0.85)}"><circle cx="7.4" cy="5.88" r="0.22" fill="#4a3a2a" stroke="${INK}" stroke-width="1" ${NS}/><circle cx="7.4" cy="5.88" r="0.1" fill="#8a7a62"/><rect x="7.85" y="5.75" width="0.3" height="0.22" fill="#e08a3c" stroke="${INK}" stroke-width=".8" ${NS}/></g>`);
  parts.push(`</g>`);

  /* --- filing drawer (against the left wall, between desk and plant) --- */
  parts.push(`<g class="obj" data-id="drawer" tabindex="0" role="button" aria-label="Filing drawer">`);
  parts.push(box(0.05, 6.45, 0, 1.5, 1.7, 2.3, { top: "#8fa6c2", left: "#6f88a6", right: "#576f8d" }));
  parts.push(`<g transform="${planeX(1.55)}">${[0, 1, 2].map((i) => `<rect x="6.6" y="${(0.15 + i * 0.7).toFixed(2)}" width="1.4" height="0.58" fill="#7f98b7" stroke="${INK}" stroke-width="1.2" ${NS}/><rect x="7.0" y="${(0.38 + i * 0.7).toFixed(2)}" width="0.55" height="0.12" fill="#f6f0e4" stroke="${INK}" stroke-width=".8" ${NS}/>`).join("")}</g>`);
  parts.push(`</g>`);

  /* --- plant --- */
  parts.push(`<g class="obj" data-id="plant" tabindex="0" role="button" aria-label="Plant">`);
  parts.push(box(0.8, 8.4, 0, 0.9, 0.9, 0.85, { top: "#4b2f20", left: "#d98350", right: "#b56a3d" }));
  const [px, py] = P(1.25, 8.85, 0.85);
  parts.push(`<g id="scene-plant" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(1.05)"><g class="sway">${plantArt(plantStageNow)}</g></g>`);
  parts.push(`</g>`);

  container.innerHTML = `<svg viewBox="0 0 1000 780" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="An isometric room with a desk, bookshelf, plant, telescope and window">${parts.join("")}</svg>`;
  return {
    svg: container.querySelector("svg"),
    setPlantStage(stage) {
      const g = container.querySelector("#scene-plant .sway");
      if (g) g.innerHTML = plantArt(stage);
    },
  };
}
