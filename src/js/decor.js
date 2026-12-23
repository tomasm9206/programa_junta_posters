/* Ilustrações vetoriais. Todas usam as variáveis de cor do cartaz
   (--c1, --c2, --c3...) para mudarem com a paleta e com o modo preto e branco. */
(function () {
  'use strict';

  const C1 = 'var(--c1)', C2 = 'var(--c2)', C3 = 'var(--c3)', W = 'var(--paper)';
  const f = c => `style="fill:${c}"`;
  const s = (c, w) => `style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"`;
  const svg = (inner, vb = '0 0 100 100') =>
    `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
  const r2 = n => Math.round(n * 100) / 100;

  function starPts(cx, cy, R, r, n = 5, rot = -90) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (rot + i * 180 / n) * Math.PI / 180, rad = i % 2 ? r : R;
      p.push(`${r2(cx + rad * Math.cos(a))},${r2(cy + rad * Math.sin(a))}`);
    }
    return p.join(' ');
  }
  const pol = (a, R, cx = 50, cy = 50) => [r2(cx + R * Math.cos(a)), r2(cy + R * Math.sin(a))];

  const I = {};

  I.star = (c = C3) => svg(`<polygon points="${starPts(50, 52, 46, 19)}" ${f(c)}/>`);
  I.sparkle = (c = C3) => svg(`<path d="M50 2C53 36 64 47 98 50C64 53 53 64 50 98C47 64 36 53 2 50C36 47 47 36 50 2Z" ${f(c)}/>`);

  I.snowflake = (c = C2) => {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const [x, y] = pol(a, 44), [mx, my] = pol(a, 26), [nx, ny] = pol(a, 36);
      d += `M50 50L${x} ${y}`;
      [[mx, my, 13], [nx, ny, 8]].forEach(([px, py, l]) => {
        const [ax, ay] = [px + l * Math.cos(a + 0.8), py + l * Math.sin(a + 0.8)];
        const [bx, by] = [px + l * Math.cos(a - 0.8), py + l * Math.sin(a - 0.8)];
        d += `M${r2(px)} ${r2(py)}L${r2(ax)} ${r2(ay)}M${r2(px)} ${r2(py)}L${r2(bx)} ${r2(by)}`;
      });
    }
    return svg(`<path d="${d}" ${s(c, 4.5)}/><circle cx="50" cy="50" r="6" ${f(c)}/>`);
  };

  I.tree = () => svg(`
    <rect x="44" y="84" width="12" height="13" rx="2" ${f(C3)} style="fill:#7a4a24"/>
    <path d="M50 12 L80 46 H66 L88 70 H70 L94 90 H6 L30 70 H12 L34 46 H20 Z" ${f(C2)}/>
    <path d="M28 58 Q50 66 72 54 M20 80 Q50 90 82 76" ${s(C3, 2.4)}/>
    <circle cx="38" cy="50" r="3.6" ${f(C1)}/><circle cx="62" cy="62" r="3.6" ${f(C1)}/>
    <circle cx="30" cy="80" r="3.6" ${f(C3)}/><circle cx="56" cy="78" r="3.6" ${f(C1)}/>
    <circle cx="74" cy="84" r="3.6" ${f(C3)}/><circle cx="46" cy="38" r="3" ${f(C3)}/>
    <circle cx="52" cy="58" r="3" ${f(C3)}/>
    <polygon points="${starPts(50, 11, 11, 4.6)}" ${f(C3)}/>`);

  I.bauble = (c = C1) => svg(`
    <rect x="43" y="10" width="14" height="10" rx="2" ${f(C3)}/>
    <path d="M50 4 a5 5 0 1 1 -0.1 0" ${s(C3, 2.5)}/>
    <circle cx="50" cy="58" r="38" ${f(c)}/>
    <path d="M14 52 Q50 70 86 52" ${s(C3, 4)}/>
    <path d="M17 68 Q50 84 83 68" ${s(W, 2)} opacity=".5"/>
    <ellipse cx="36" cy="40" rx="8" ry="12" transform="rotate(30 36 40)" ${f(W)} opacity=".35"/>`);

  I.holly = () => svg(`
    <path d="M50 52 C40 40 28 44 18 34 C22 42 14 46 8 48 C16 52 14 60 8 66 C20 62 26 70 30 76 C32 66 42 62 50 52Z" ${f(C2)}/>
    <path d="M50 52 C60 40 72 44 82 34 C78 42 86 46 92 48 C84 52 86 60 92 66 C80 62 74 70 70 76 C68 66 58 62 50 52Z" ${f(C2)}/>
    <path d="M50 52 L22 44 M50 52 L78 44" ${s(W, 1.5)} opacity=".4"/>
    <circle cx="44" cy="56" r="8" ${f(C1)}/><circle cx="57" cy="56" r="8" ${f(C1)}/><circle cx="50" cy="45" r="8" ${f(C1)}/>`);

  I.glasses = () => svg(`
    <g transform="rotate(-14 34 50)">
      <path d="M22 10 H46 L44 38 C43 48 38 52 34 52 C30 52 25 48 24 38 Z" ${f(C3)} opacity=".9"/>
      <path d="M22 10 H46 L44 38 C43 48 38 52 34 52 C30 52 25 48 24 38 Z" ${s(C3, 2.5)}/>
      <path d="M34 52 V84 M24 88 H44" ${s(C3, 3.5)}/>
      <circle cx="30" cy="30" r="1.8" ${f(W)}/><circle cx="37" cy="22" r="1.4" ${f(W)}/><circle cx="33" cy="40" r="1.4" ${f(W)}/>
    </g>
    <g transform="rotate(14 66 50)">
      <path d="M54 10 H78 L76 38 C75 48 70 52 66 52 C62 52 57 48 56 38 Z" ${f(C3)} opacity=".9"/>
      <path d="M54 10 H78 L76 38 C75 48 70 52 66 52 C62 52 57 48 56 38 Z" ${s(C3, 2.5)}/>
      <path d="M66 52 V84 M56 88 H76" ${s(C3, 3.5)}/>
      <circle cx="62" cy="26" r="1.6" ${f(W)}/><circle cx="70" cy="34" r="1.8" ${f(W)}/>
    </g>
    <path d="M50 4 V0 M42 6 L38 2 M58 6 L62 2" ${s(C3, 2.5)}/>
    <polygon points="${starPts(50, 6, 5, 2)}" ${f(C3)}/>`);

  I.firework = (c = C3) => {
    let d = '', dots = '';
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n, L = i % 2 ? 34 : 44;
      const [x1, y1] = pol(a, 12), [x2, y2] = pol(a, L), [x3, y3] = pol(a, L + 6);
      d += `M${x1} ${y1}L${x2} ${y2}`;
      dots += `<circle cx="${x3}" cy="${y3}" r="${i % 2 ? 1.8 : 2.6}" ${f(c)}/>`;
    }
    return svg(`<path d="${d}" ${s(c, 2.6)}/>${dots}<circle cx="50" cy="50" r="4" ${f(c)}/>`);
  };

  I.confetti = () => svg(`
    <rect x="10" y="14" width="12" height="6" rx="1.5" transform="rotate(30 16 17)" ${f(C1)}/>
    <rect x="62" y="8" width="12" height="6" rx="1.5" transform="rotate(-25 68 11)" ${f(C2)}/>
    <circle cx="44" cy="30" r="4.5" ${f(C3)}/>
    <rect x="76" y="46" width="12" height="6" rx="1.5" transform="rotate(60 82 49)" ${f(C3)}/>
    <path d="M20 60 q6 -8 12 0 t12 0" ${s(C2, 3)}/>
    <circle cx="70" cy="80" r="4" ${f(C1)}/>
    <rect x="34" y="78" width="12" height="6" rx="1.5" transform="rotate(-40 40 81)" ${f(C1)}/>
    <circle cx="14" cy="88" r="3.5" ${f(C2)}/>`);

  I.crown = (c = C3) => svg(`
    <path d="M10 74 L6 30 L30 50 L50 18 L70 50 L94 30 L90 74 Z" ${f(c)}/>
    <rect x="10" y="76" width="80" height="12" rx="3" ${f(c)}/>
    <circle cx="6" cy="28" r="5" ${f(c)}/><circle cx="50" cy="15" r="6" ${f(c)}/><circle cx="94" cy="28" r="5" ${f(c)}/>
    <circle cx="30" cy="82" r="3.4" ${f(C1)}/><circle cx="50" cy="82" r="3.4" ${f(C2)}/><circle cx="70" cy="82" r="3.4" ${f(C1)}/>
    <path d="M50 46 l7 11 -7 11 -7 -11z" ${f(C1)}/>`);

  I.mask = () => svg(`
    <path d="M6 40 C6 30 24 26 50 34 C76 26 94 30 94 40 C94 62 76 72 62 66 C56 63 54 56 50 56 C46 56 44 63 38 66 C24 72 6 62 6 40Z" ${f(C1)}/>
    <ellipse cx="30" cy="46" rx="10" ry="7" ${f(W)}/><ellipse cx="70" cy="46" rx="10" ry="7" ${f(W)}/>
    <path d="M10 36 C22 26 36 30 46 34 M54 34 C64 30 78 26 90 36" ${s(C3, 2.5)}/>
    <path d="M86 30 C92 14 84 4 72 2 C80 12 80 20 76 28Z" ${f(C2)}/>
    <path d="M90 32 C100 22 98 10 92 4 C94 16 92 22 86 30Z" ${f(C3)}/>
    <path d="M50 56 V96" ${s(C3, 2.5)}/>`);

  I.cross = (c = C3) => {
    let rays = '';
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12, [x1, y1] = pol(a, 30, 50, 34), [x2, y2] = pol(a, i % 2 ? 40 : 46, 50, 34);
      rays += `M${x1} ${y1}L${x2} ${y2}`;
    }
    return svg(`<path d="${rays}" ${s(c, 1.6)} opacity=".6"/>
      <path d="M45 8 H55 V28 H72 V38 H55 V94 H45 V38 H28 V28 H45 Z" ${f(c)}/>`);
  };

  I.flower = (c = C1) => {
    let p = '';
    for (let i = 0; i < 6; i++) p += `<ellipse cx="50" cy="26" rx="13" ry="22" transform="rotate(${i * 60} 50 50)" ${f(c)} opacity=".9"/>`;
    return svg(`${p}<circle cx="50" cy="50" r="12" ${f(C3)}/>`);
  };

  I.egg = (c = C1) => svg(`
    <path d="M50 6 C74 6 88 44 88 64 C88 84 72 96 50 96 C28 96 12 84 12 64 C12 44 26 6 50 6Z" ${f(c)}/>
    <path d="M14 56 L24 48 L34 56 L44 48 L54 56 L64 48 L74 56 L86 48" ${s(W, 4)}/>
    <path d="M14 74 Q50 86 86 74" ${s(C3, 4)}/>
    <circle cx="34" cy="34" r="3.5" ${f(C3)}/><circle cx="50" cy="26" r="3.5" ${f(C3)}/><circle cx="66" cy="34" r="3.5" ${f(C3)}/>`);

  I.chestnut = () => svg(`
    <path d="M50 8 C60 18 86 34 86 62 C86 82 70 94 50 94 C30 94 14 82 14 62 C14 34 40 18 50 8Z" ${f(C1)}/>
    <path d="M18 72 C26 80 40 84 50 84 C60 84 74 80 82 72 C84 82 70 94 50 94 C30 94 16 82 18 72Z" ${f(C3)}/>
    <path d="M50 8 L50 2" ${s(C1, 4)}/>
    <ellipse cx="36" cy="40" rx="6" ry="14" transform="rotate(25 36 40)" ${f(W)} opacity=".25"/>`);

  I.leaf = (c = C2) => svg(`
    <path d="M50 96 C50 80 48 70 50 60 C30 66 12 56 8 36 C24 40 30 30 26 16 C38 24 46 18 50 4 C54 18 62 24 74 16 C70 30 76 40 92 36 C88 56 70 66 50 60" ${f(c)}/>
    <path d="M50 96 V20 M50 60 L30 40 M50 60 L70 40 M50 44 L38 30 M50 44 L62 30" ${s(W, 2)} opacity=".45"/>`);

  I.candle = () => svg(`
    <path d="M50 4 C60 18 62 28 50 38 C38 28 40 18 50 4Z" ${f(C3)}/>
    <path d="M50 16 C54 22 55 28 50 33 C45 28 46 22 50 16Z" ${f(W)} opacity=".7"/>
    <path d="M50 38 V44" ${s(C1, 2)}/>
    <rect x="36" y="44" width="28" height="48" rx="3" ${f(C1)}/>
    <path d="M42 44 v10 q0 4 3 4 q3 0 3 -4 v-10" ${f(W)} opacity=".35"/>
    <rect x="28" y="90" width="44" height="7" rx="3" ${f(C3)}/>`);

  I.carnation = () => {
    let petals = '';
    const ring = [[50, 30, 18], [34, 34, 13], [66, 34, 13], [40, 22, 11], [60, 22, 11], [50, 16, 10]];
    ring.forEach(([x, y, r]) => {
      let d = '';
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI + i * Math.PI / 12, rr = r + (i % 2 ? 0 : 3);
        d += (i ? 'L' : 'M') + r2(x + rr * Math.cos(a)) + ' ' + r2(y + rr * Math.sin(a) * 0.9);
      }
      petals += `<path d="${d}Z" ${f(C1)}/>`;
    });
    return svg(`
      <path d="M50 44 C52 62 48 78 52 98" ${s(C2, 3.5)}/>
      <path d="M51 72 C62 66 72 66 82 58 C72 72 62 74 51 76Z" ${f(C2)}/>
      <path d="M50 86 C40 80 30 80 20 74 C30 88 40 88 50 90Z" ${f(C2)}/>
      ${petals}
      <path d="M38 40 L50 54 L62 40 Z" ${f(C2)}/>
      <path d="M38 26 q12 -10 24 0 M36 36 q14 -8 28 0" ${s('var(--c1-deep)', 1.6)} opacity=".6"/>`);
  };

  I.gear = (c = C2) => {
    let d = '';
    const n = 10, R = 46, r = 36;
    for (let i = 0; i < n; i++) {
      const a0 = i * 2 * Math.PI / n, w = Math.PI / n * 0.55;
      const pts = [pol(a0 - w * 1.25, r), pol(a0 - w * 0.8, R), pol(a0 + w * 0.8, R), pol(a0 + w * 1.25, r)];
      d += (i ? 'L' : 'M') + pts.map(p => p.join(' ')).join('L');
    }
    return svg(`<path d="${d}Z" ${f(c)}/><circle cx="50" cy="50" r="16" ${f(W)}/>
      <circle cx="50" cy="50" r="7" ${f(c)}/>`);
  };

  I.wheat = (c = C3) => {
    let g = '';
    for (let i = 0; i < 6; i++) {
      const y = 20 + i * 10;
      g += `<ellipse cx="42" cy="${y}" rx="5" ry="9" transform="rotate(-28 42 ${y})" ${f(c)}/>`;
      g += `<ellipse cx="58" cy="${y}" rx="5" ry="9" transform="rotate(28 58 ${y})" ${f(c)}/>`;
    }
    return svg(`<path d="M50 6 V98" ${s(c, 3)}/>${g}<ellipse cx="50" cy="10" rx="5" ry="9" ${f(c)}/>`);
  };

  I.monstrance = () => {
    let rays = '';
    for (let i = 0; i < 32; i++) {
      const a = i * Math.PI / 16, [x1, y1] = pol(a, 18, 50, 36), [x2, y2] = pol(a, i % 2 ? 28 : 34, 50, 36);
      rays += `M${x1} ${y1}L${x2} ${y2}`;
    }
    return svg(`<path d="${rays}" ${s(C3, 2.4)}/>
      <circle cx="50" cy="36" r="15" ${f(C3)}/><circle cx="50" cy="36" r="10" ${f(W)}/>
      <path d="M47 68 H53 L56 86 H44 Z" ${f(C3)}/>
      <path d="M50 51 V70" ${s(C3, 5)}/>
      <path d="M30 96 Q50 82 70 96 Z" ${f(C3)}/>`);
  };

  I.flag = () => svg(`
    <path d="M14 6 V96" ${s('var(--ink)', 3)}/>
    <path d="M16 10 C40 4 60 16 92 8 V62 C60 70 40 58 16 64 Z" ${f(C2)}/>
    <path d="M16 10 C26 8 34 8 42 9 V60 C34 59 26 61 16 64 Z" ${f(C1)}/>
    <circle cx="42" cy="36" r="13" ${s(C3, 3)}/>
    <path d="M37 30 h10 v9 q0 6 -5 7 q-5 -1 -5 -7 z" ${f(W)}/>
    <path d="M37 30 h10 v9 q0 6 -5 7 q-5 -1 -5 -7 z" ${s(C2, 1.4)}/>`);

  I.laurel = (c = C2) => {
    let leaves = '';
    for (let side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const t = 0.15 + i * 0.11, a = Math.PI / 2 + side * (t * Math.PI);
        const x = 50 + 40 * Math.cos(a), y = 46 + 40 * Math.sin(a);
        const rot = (a * 180 / Math.PI) + (side > 0 ? 90 : -90) + side * 30;
        leaves += `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="4.2" ry="9" transform="rotate(${r2(rot)} ${r2(x)} ${r2(y)})" ${f(c)}/>`;
      }
    }
    return svg(`<path d="M50 86 C30 86 12 68 12 46 M50 86 C70 86 88 68 88 46" ${s(c, 2)}/>${leaves}
      <path d="M44 88 L50 84 L56 88 L54 96 L50 92 L46 96Z" ${f(C1)}/>`);
  };

  I.stars12 = () => {
    let st = '';
    for (let i = 0; i < 12; i++) {
      const [x, y] = pol(i * Math.PI / 6 - Math.PI / 2, 38);
      st += `<polygon points="${starPts(x, y, 7, 3)}" ${f(C3)}/>`;
    }
    return svg(`${st}<path d="M44 34 C44 22 56 22 56 34 C56 40 52 42 50 44 C48 42 44 40 44 34Z" ${f(C1)} opacity=".0"/>
      <polygon points="${starPts(50, 52, 20, 8)}" ${f(C1)}/>`);
  };

  I.basil = () => {
    let bush = '';
    const blobs = [[50, 36, 22], [32, 44, 15], [68, 44, 15], [40, 26, 14], [60, 26, 14], [50, 18, 12]];
    blobs.forEach(([x, y, r]) => bush += `<circle cx="${x}" cy="${y}" r="${r}" ${f(C2)}/>`);
    let dots = '';
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, rr = 6 + (i * 7) % 22;
      dots += `<circle cx="${r2(50 + rr * Math.cos(a))}" cy="${r2(36 + rr * Math.sin(a) * 0.7)}" r="1.4" ${f(W)} opacity=".35"/>`;
    }
    return svg(`${bush}${dots}
      <path d="M50 30 V4" ${s('var(--ink)', 1.2)}/>
      <path d="M50 4 L66 8 L50 13 Z" ${f(C1)}/>
      <path d="M58 16 c-4 -5 -11 -2 -8 4 l8 7 l8 -7 c3 -6 -4 -9 -8 -4z" ${f(C1)}/>
      <path d="M26 58 H74 L68 96 H32 Z" ${f(C1)}/>
      <rect x="22" y="54" width="56" height="9" rx="2" ${f(C1)}/>
      <path d="M34 74 h32 M36 84 h28" ${s(W, 2.4)} opacity=".6"/>`);
  };

  I.heart = (c = C1) => svg(`<path d="M50 90 C30 74 6 58 6 34 C6 18 18 8 32 8 C40 8 46 12 50 20 C54 12 60 8 68 8 C82 8 94 18 94 34 C94 58 70 74 50 90Z" ${f(c)}/>
    <path d="M24 30 C24 22 30 18 36 18" ${s(W, 4)} opacity=".4"/>`);

  I.music = () => svg(`
    <path d="M36 74 V18 L84 8 V64" ${s(C1, 6)}/>
    <path d="M36 26 L84 16" ${s(C1, 8)}/>
    <ellipse cx="26" cy="76" rx="13" ry="10" transform="rotate(-20 26 76)" ${f(C1)}/>
    <ellipse cx="74" cy="66" rx="13" ry="10" transform="rotate(-20 74 66)" ${f(C1)}/>
    <polygon points="${starPts(14, 22, 9, 3.6)}" ${f(C3)}/>
    <polygon points="${starPts(90, 86, 7, 3)}" ${f(C2)}/>`);

  I.bunting = () => {
    const cols = [C1, C3, C2];
    let t = '';
    for (let i = 0; i < 7; i++) {
      const x = 4 + i * 13.4, y = 10 + Math.sin((i + 0.5) / 7 * Math.PI) * 10;
      t += `<path d="M${r2(x)} ${r2(y)} L${r2(x + 12)} ${r2(y)} L${r2(x + 6)} ${r2(y + 22)} Z" ${f(cols[i % 3])}/>`;
    }
    return svg(`<path d="M2 8 Q50 30 98 8" ${s('var(--ink)', 1.2)}/>${t}`, '0 0 100 40');
  };

  /* ----- avisos ----- */
  I.info = () => svg(`<circle cx="50" cy="50" r="46" ${f(C1)}/><circle cx="50" cy="27" r="7" ${f(W)}/>
    <rect x="43" y="40" width="14" height="38" rx="4" ${f(W)}/>`);
  I.warning = () => svg(`<path d="M50 6 L96 88 H4 Z" ${f(C1)} style="fill:var(--c1);stroke:var(--c1);stroke-width:8;stroke-linejoin:round"/>
    <path d="M50 22 L84 82 H16 Z" ${f(W)}/>
    <rect x="45" y="36" width="10" height="28" rx="3" ${f('var(--ink)')}/><circle cx="50" cy="73" r="5.5" ${f('var(--ink)')}/>`);
  I.door = () => svg(`<rect x="22" y="8" width="56" height="86" rx="3" ${f(C1)}/>
    <rect x="30" y="16" width="40" height="78" ${f(W)} opacity=".2"/>
    <circle cx="62" cy="54" r="4" ${f(C3)}/>
    <rect x="8" y="30" width="84" height="26" rx="4" ${f(C3)} transform="rotate(-8 50 43)"/>
    <text x="50" y="49" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="13" transform="rotate(-8 50 43)" style="fill:var(--ink)">FECHADO</text>`);
  I.clock = () => {
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, [x1, y1] = pol(a, 34), [x2, y2] = pol(a, i % 3 ? 38 : 31);
      ticks += `M${x1} ${y1}L${x2} ${y2}`;
    }
    return svg(`<circle cx="50" cy="50" r="46" ${f(C1)}/><circle cx="50" cy="50" r="40" ${f(W)}/>
      <path d="${ticks}" ${s(C1, 3)}/><path d="M50 50 V24 M50 50 L68 60" ${s('var(--ink)', 5)}/>
      <circle cx="50" cy="50" r="4" ${f(C3)}/>`);
  };
  I.people = () => svg(`
    <circle cx="26" cy="34" r="11" ${f(C2)}/><path d="M6 86 C6 62 46 62 46 86Z" ${f(C2)}/>
    <circle cx="74" cy="34" r="11" ${f(C2)}/><path d="M54 86 C54 62 94 62 94 86Z" ${f(C2)}/>
    <circle cx="50" cy="28" r="14" ${f(C1)}/><path d="M22 92 C22 58 78 58 78 92Z" ${f(C1)}/>`);
  I.calendar = () => svg(`<rect x="8" y="14" width="84" height="78" rx="8" ${f(W)} style="fill:var(--paper);stroke:var(--c1);stroke-width:5"/>
    <path d="M8 22 a8 8 0 0 1 8 -8 h68 a8 8 0 0 1 8 8 v14 h-84z" ${f(C1)}/>
    <rect x="26" y="4" width="8" height="18" rx="3" ${f('var(--ink)')}/><rect x="66" y="4" width="8" height="18" rx="3" ${f('var(--ink)')}/>
    <g ${f(C2)}><rect x="20" y="46" width="12" height="10" rx="2"/><rect x="44" y="46" width="12" height="10" rx="2"/><rect x="68" y="46" width="12" height="10" rx="2"/>
    <rect x="20" y="66" width="12" height="10" rx="2"/><rect x="68" y="66" width="12" height="10" rx="2"/></g>
    <polygon points="${starPts(50, 71, 9, 4)}" ${f(C3)}/>`);
  I.cone = () => svg(`<path d="M40 10 H60 L80 84 H20 Z" ${f(C1)}/>
    <path d="M35 30 H65 L69 46 H31 Z M27 60 H73 L77 74 H23 Z" ${f(W)}/>
    <rect x="8" y="82" width="84" height="12" rx="3" ${f('var(--ink)')}/>`);
  I.drop = () => svg(`<path d="M50 4 C62 26 84 46 84 64 C84 84 68 96 50 96 C32 96 16 84 16 64 C16 46 38 26 50 4Z" ${f(C1)}/>
    <path d="M30 64 C30 74 36 82 46 84" ${s(W, 5)} opacity=".6"/>
    <path d="M22 22 L78 90" ${s(C3, 0)}/>`);

  I.scroll = () => svg(`<path d="M22 12 H76 a8 8 0 0 1 8 8 V82 a8 8 0 0 1 -8 8 H26 a8 8 0 0 1 -8 -8 V20 a8 8 0 0 1 4 -8Z" style="fill:var(--paper);stroke:var(--c1);stroke-width:4"/>
    <path d="M18 20 a8 8 0 0 1 16 0 V26 H18Z" ${f(C1)}/>
    <path d="M32 34 H72 M32 46 H72 M32 58 H64 M32 70 H56" ${s('var(--ink)', 4)} opacity=".7"/>
    <circle cx="70" cy="76" r="11" ${f(C2)}/><path d="M64 84 L60 96 L67 92 L70 98 L73 92 L80 96 L76 84Z" ${f(C2)}/>
    <circle cx="70" cy="76" r="6" ${f(C3)}/>`);
  I.cake = () => svg(`<rect x="14" y="52" width="72" height="40" rx="6" ${f(C1)}/>
    <path d="M14 62 C22 70 30 54 38 62 C46 70 54 54 62 62 C70 70 78 54 86 62 V58 a6 6 0 0 0 -6 -6 H20 a6 6 0 0 0 -6 6Z" ${f(W)}/>
    <rect x="10" y="88" width="80" height="6" rx="3" ${f(C2)}/>
    <g ${f(C3)}><rect x="30" y="30" width="6" height="22" rx="2"/><rect x="47" y="26" width="6" height="26" rx="2"/><rect x="64" y="30" width="6" height="22" rx="2"/></g>
    <g ${f(C2)}><path d="M33 16 C37 22 37 26 33 28 C29 26 29 22 33 16Z"/><path d="M50 12 C54 18 54 22 50 24 C46 22 46 18 50 12Z"/><path d="M67 16 C71 22 71 26 67 28 C63 26 63 22 67 16Z"/></g>
    <g ${f(C3)}><circle cx="28" cy="76" r="3"/><circle cx="50" cy="80" r="3"/><circle cx="72" cy="76" r="3"/></g>`);
  I.sun = () => {
    let r = '';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, [x1, y1] = pol(a, 30), [x2, y2] = pol(a, i % 2 ? 42 : 47); r += `M${x1} ${y1}L${x2} ${y2}`; }
    return svg(`<path d="${r}" ${s(C3, 6)}/><circle cx="50" cy="50" r="24" ${f(C1)}/><circle cx="50" cy="50" r="17" ${f(C3)} opacity=".55"/>`);
  };
  I.truck = () => svg(`<rect x="6" y="28" width="54" height="40" rx="4" ${f(C1)}/>
    <path d="M60 40 H78 L92 56 V68 H60Z" ${f(C2)}/><path d="M66 45 H76 L85 56 H66Z" ${f(W)}/>
    <circle cx="24" cy="72" r="10" ${f('var(--ink)')}/><circle cx="24" cy="72" r="4" ${f(W)}/>
    <circle cx="76" cy="72" r="10" ${f('var(--ink)')}/><circle cx="76" cy="72" r="4" ${f(W)}/>
    <path d="M16 40 H50 M16 50 H44" ${s(W, 4)} opacity=".7"/>`);
  I.paw = () => svg(`<path d="M50 50 C66 50 80 66 78 78 C76 90 62 86 50 86 C38 86 24 90 22 78 C20 66 34 50 50 50Z" ${f(C1)}/>
    <g ${f(C2)}><ellipse cx="22" cy="42" rx="9" ry="12" transform="rotate(-20 22 42)"/><ellipse cx="40" cy="22" rx="9" ry="13"/>
    <ellipse cx="60" cy="22" rx="9" ry="13"/><ellipse cx="78" cy="42" rx="9" ry="12" transform="rotate(20 78 42)"/></g>`);
  I.ballot = () => svg(`<path d="M30 8 H70 V48 H30Z" style="fill:var(--paper);stroke:var(--ink);stroke-width:3"/>
    <path d="M38 26 L47 36 L63 18" ${s(C1, 6)}/>
    <rect x="10" y="44" width="80" height="48" rx="6" ${f(C2)}/><rect x="26" y="42" width="48" height="7" rx="3" ${f('var(--ink)')}/>
    <rect x="30" y="64" width="40" height="12" rx="3" ${f(W)} opacity=".85"/>`);
  I.document = () => svg(`<path d="M20 6 H62 L82 26 V94 H20Z" style="fill:var(--paper);stroke:var(--c1);stroke-width:4;stroke-linejoin:round"/>
    <path d="M62 6 V26 H82" ${s('var(--c1)', 4)}/>
    <path d="M32 40 H70 M32 52 H70 M32 64 H62" ${s('var(--ink)', 4)} opacity=".65"/>
    <circle cx="66" cy="80" r="12" ${f(C2)}/><path d="M60 80 L65 85 L73 75" ${s(W, 4)}/>`);

  /* ----- Lenço dos Namorados: motivos bordados ----- */
  const E1 = 'var(--e1)', E2 = 'var(--e2)', E3 = 'var(--e3)', E4 = 'var(--e4)', EK = 'var(--ek)';
  const ponto = (c, w = 1.6) => `style="fill:none;stroke:${c};stroke-width:${w};stroke-dasharray:${w * 1.6} ${w * 1.1};stroke-linecap:round"`;
  const HEART = 'M50 88 C30 72 8 58 8 34 C8 19 19 9 32 9 C40 9 46 13 50 21 C54 13 60 9 68 9 C81 9 92 19 92 34 C92 58 70 72 50 88Z';
  const HEART_IN = 'M50 74 C35 62 20 52 20 36 C20 27 27 21 34 21 C41 21 46 26 50 33 C54 26 59 21 66 21 C73 21 80 27 80 36 C80 52 65 62 50 74Z';
  I['emb-heart'] = (c = E1) => svg(`<path d="${HEART}" ${f(c)}/><path d="${HEART_IN}" ${ponto('#fff', 2.2)} opacity=".85"/>`);
  I['emb-flower'] = (c = E2) => {
    let p = '';
    for (let i = 0; i < 5; i++) p += `<ellipse cx="50" cy="30" rx="11" ry="17" transform="rotate(${i * 72} 50 50)" ${f(c)}/>`;
    return svg(`<path d="M50 60 Q48 80 50 98" ${s(E3, 3)}/><path d="M50 84 C38 78 30 82 24 74 C36 72 44 76 50 84Z M50 90 C62 84 70 88 76 80 C64 78 56 82 50 90Z" ${f(E3)}/>
      <g transform="translate(0 -6)">${p}<circle cx="50" cy="50" r="9" ${f(E4)}/><circle cx="50" cy="50" r="13" ${ponto('#fff', 1.6)} opacity=".7"/></g>`);
  };
  I['emb-bird'] = (c = E2) => svg(`
    <path d="M12 58 C14 40 32 30 50 34 C58 24 70 20 80 26 C74 28 72 32 74 36 L90 40 L76 44 C76 62 60 76 38 74 C26 73 16 68 12 58Z" ${f(c)}/>
    <path d="M30 50 C40 40 54 40 62 50 C52 50 42 54 36 62 C34 58 32 54 30 50Z" ${f(E4)}/>
    <circle cx="74" cy="31" r="2.4" fill="#fff"/>
    <path d="M18 56 C30 66 50 68 66 58" ${ponto('#fff', 1.6)} opacity=".7"/>
    <path d="M86 42 C92 46 96 52 94 60" ${s(E3, 2.4)}/><ellipse cx="96" cy="52" rx="3" ry="6" transform="rotate(-20 96 52)" ${f(E3)}/>`);
  I['emb-key'] = (c = EK) => svg(`<circle cx="30" cy="50" r="16" ${s(c, 5)}/><circle cx="30" cy="50" r="6" ${f(E1)}/>
    <path d="M46 50 H92 M78 50 V64 M88 50 V60" ${s(c, 5)}/>`);
  I.lenco = () => svg(`
    <path d="M40 96 C70 110 130 110 160 96" ${s(E3, 3)}/>
    <path d="M58 104 C52 112 44 112 40 108 C48 104 52 104 58 104Z M142 104 C148 112 156 112 160 108 C152 104 148 104 142 104Z" ${f(E3)}/>
    <g transform="translate(10 18) scale(.5)">${I['emb-bird']().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
    <g transform="translate(190 18) scale(-.5 .5)">${I['emb-bird']().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
    <g transform="translate(62 4) scale(.76)"><path d="${HEART}" ${f(E1)}/><path d="${HEART_IN}" ${ponto('#fff', 2.4)} opacity=".9"/></g>
    <g transform="translate(86 40) scale(.28)"><path d="${HEART}" ${f(E4)}/></g>
    <g transform="translate(54 84) scale(.2)">${I['emb-flower'](E2).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
    <g transform="translate(126 84) scale(.2)">${I['emb-flower'](E1).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`, '0 0 200 116');

  /* Moldura bordada do lenço: motivos em volta do cartaz.
     aspect = largura/altura do cartaz; posições em cqmin */
  function bordado(aspect = 0.707) {
    const W = aspect >= 1 ? 100 * aspect : 100, H = aspect >= 1 ? 100 : 100 / aspect;
    const m = 9.5, sp = 10.5, sz = 6.4;
    const seq = [['emb-heart', E1], ['emb-flower', E2], ['emb-bird', E2], ['emb-flower', E1], ['emb-heart', E1], ['emb-key', EK], ['emb-flower', E4]];
    let k = 0, html = '';
    const put = (x, y, size, name, color, flip) => {
      html += `<i class="em" style="left:${(x - size / 2).toFixed(2)}cqmin;top:${(y - size / 2).toFixed(2)}cqmin;width:${size}cqmin;height:${size}cqmin${flip ? ';transform:scaleX(-1)' : ''}">${icon(name, color)}</i>`;
    };
    const edge = (x0, y0, x1, y1, flip) => {
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / sp));
      for (let i = 1; i < n; i++) {
        const t = i / n, [nm, c] = seq[k++ % seq.length];
        put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, sz, nm, c, flip);
      }
    };
    edge(m, m, W - m, m); edge(m, H - m, W - m, H - m, true);
    edge(m, m, m, H - m); edge(W - m, m, W - m, H - m, true);
    [[m, m], [W - m, m], [m, H - m], [W - m, H - m]].forEach(([x, y], i) => put(x, y, 9, 'emb-heart', E1, i % 2));
    return html;
  }

  /* ---------- utilitários ---------- */
  function icon(name, color) {
    const fn = I[name];
    return fn ? fn(color) : '';
  }

  // gerador pseudo-aleatório determinístico (o mesmo desenho sempre que se abre)
  function rng(seed) {
    let t = seed >>> 0;
    return () => {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(str) { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }

  /* Espalha ícones pela área, evitando sobreposições.
     opts: n, min, max (tamanho em % do lado menor), avoid {x0,y0,x1,y1} em %, colors[] */
  function scatter(keys, seedStr, opts = {}) {
    keys = keys.filter(k => k !== 'bunting');
    if (!keys.length) return '';
    const R = rng(hash(seedStr));
    const n = opts.n || 18, min = opts.min || 3, max = opts.max || 8;
    const placed = [];
    let html = '';
    for (let tries = 0; placed.length < n && tries < n * 40; tries++) {
      const x = R() * 100, y = R() * 100, size = min + R() * (max - min);
      const a = opts.avoid;
      if (a && x > a.x0 && x < a.x1 && y > a.y0 && y < a.y1) continue;
      if (opts.band && !(y < opts.band[0] || y > opts.band[1])) continue;
      if (placed.some(p => Math.hypot(p.x - x, p.y - y) < (p.size + size) * 0.75)) continue;
      placed.push({ x, y, size });
      const k = keys[Math.floor(R() * keys.length)];
      const rot = Math.round((R() - 0.5) * 60);
      const op = opts.opacity ? opts.opacity[0] + R() * (opts.opacity[1] - opts.opacity[0]) : 1;
      const color = opts.colors ? opts.colors[Math.floor(R() * opts.colors.length)] : undefined;
      html += `<i class="sc" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--s:${size.toFixed(2)};transform:translate(-50%,-50%) rotate(${rot}deg);opacity:${op.toFixed(2)}">${icon(k, color)}</i>`;
    }
    return html;
  }

  function bunting(n = 14) {
    const cols = [C1, C3, C2];
    let t = '';
    const w = 1000 / n;
    for (let i = 0; i < n; i++) {
      const x = i * w + 4, yc = 14 + Math.sin((i + 0.5) / n * Math.PI) * 50;
      t += `<path d="M${r2(x)} ${r2(yc - 4)} L${r2(x + w - 8)} ${r2(yc - 4)} L${r2(x + w / 2 - 4)} ${r2(yc + 64)} Z" ${f(cols[i % 3])}/>`;
    }
    return `<svg class="bunting" viewBox="0 0 1000 130" preserveAspectRatio="none"><path d="M0 6 Q500 120 1000 6" ${s('var(--ink)', 2.5)}/>${t}</svg>`;
  }

  // ornamento de canto (flor-de-lis estilizada / arabesco)
  const corner = () => svg(`
    <path d="M4 96 V30 C4 14 14 4 30 4 H96" ${s('currentColor', 2.2)}/>
    <path d="M12 96 V36 C12 22 22 12 36 12 H96" ${s('currentColor', 1)}/>
    <path d="M22 44 C22 30 30 22 44 22 C36 28 32 36 34 44 C28 40 24 42 22 44Z" ${f('currentColor')}/>
    <circle cx="20" cy="20" r="4" ${f('currentColor')}/>
    <path d="M50 4 c4 6 10 6 14 0 M4 50 c6 4 6 10 0 14" ${s('currentColor', 1.6)}/>`);

  // divisor ornamental
  const divider = (key) => `<div class="divider"><span class="ln"></span><span class="dv-ic">${icon(key || 'sparkle', 'var(--c3)')}</span><span class="ln"></span></div>`;

  window.DECOR = { icon, scatter, bunting, corner, divider, bordado, names: Object.keys(I) };
})();
