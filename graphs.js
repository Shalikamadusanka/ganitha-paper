// SVG generators for every graph / diagram type
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = n => +n.toFixed(2);
  const num = (v, d) => (v === '' || v === null || isNaN(+v) ? d : +v);
  const line = (x1, y1, x2, y2, extra = 'stroke="#000"') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" ${extra}/>`;
  const text = (x, y, s, anchor = 'middle', size = 13, extra = '') => `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" font-size="${size}" ${extra}>${esc(s)}</text>`;
  const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
  const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
  const arrow = (x, y, dx, dy) => {
    const a = Math.atan2(dy, dx), p = d => `${f(x - 9 * Math.cos(a + d))},${f(y - 9 * Math.sin(a + d))}`;
    return `<polygon points="${f(x)},${f(y)} ${p(0.4)} ${p(-0.4)}" fill="#000"/>`;
  };

  // ---- safe expression parser: 2x^2 - 3x + 1, sin(x), sqrt(x), |x| via abs(x) ----
  function compile(src) {
    const s = src.replace(/\s+/g, '').replace(/^y=/i, '').replace(/−/g, '-').replace(/π/g, 'pi');
    const tokens = s.match(/\d+\.?\d*|\.\d+|sqrt|abs|sin|cos|tan|log|ln|pi|x|e|[-+*/^()]/g) || [];
    if (tokens.join('') !== s || !s) throw new Error('තේරුම් ගන්න බැහැ: ' + src);
    let i = 0;
    const fn = { sqrt: Math.sqrt, abs: Math.abs, log: Math.log10, ln: Math.log,
      sin: v => Math.sin(v * Math.PI / 180), cos: v => Math.cos(v * Math.PI / 180), tan: v => Math.tan(v * Math.PI / 180) };
    const expr = () => {
      let a = term();
      while (tokens[i] === '+' || tokens[i] === '-') {
        const op = tokens[i++], l = a, r = term();
        a = op === '+' ? x => l(x) + r(x) : x => l(x) - r(x);
      }
      return a;
    };
    const term = () => {
      let a = unary();
      for (;;) {
        const t = tokens[i], l = a;
        if (t === '*' || t === '/') { i++; const r = unary(); a = t === '*' ? x => l(x) * r(x) : x => l(x) / r(x); }
        else if (t !== undefined && !/^[-+*/^)]$/.test(t)) { const r = power(); a = x => l(x) * r(x); }
        else return a;
      }
    };
    const unary = () => {
      if (tokens[i] === '-') { i++; const v = unary(); return x => -v(x); }
      if (tokens[i] === '+') { i++; return unary(); }
      return power();
    };
    const power = () => {
      const b = atom();
      if (tokens[i] !== '^') return b;
      i++;
      const e = unary();
      return x => Math.pow(b(x), e(x));
    };
    const atom = () => {
      const t = tokens[i++];
      if (t === '(') { const v = expr(); if (tokens[i++] !== ')') throw new Error('වරහන් අඩුයි: ' + src); return v; }
      if (t === 'x') return x => x;
      if (t === 'pi') return () => Math.PI;
      if (t === 'e') return () => Math.E;
      if (fn[t]) { const a = atom(); return x => fn[t](a(x)); }
      if (t !== undefined && /^[\d.]/.test(t)) { const n = parseFloat(t); return () => n; }
      throw new Error('තේරුම් ගන්න බැහැ: ' + src);
    };
    const result = expr();
    if (i !== tokens.length) throw new Error('තේරුම් ගන්න බැහැ: ' + src);
    return result;
  }

  // ---- coordinate plane ----
  function plane(d) {
    const xmin = num(d.xmin, -5), xmax = num(d.xmax, 5), ymin = num(d.ymin, -5), ymax = num(d.ymax, 5);
    const xs = num(d.xstep, 1), ys = num(d.ystep, 1);
    if (!(xmax > xmin && ymax > ymin && xs > 0 && ys > 0) || (xmax - xmin) / xs > 100 || (ymax - ymin) / ys > 100)
      return svg(420, 40, text(210, 25, 'අක්ෂ වල අගයන් පරීක්ෂා කරන්න'));
    const u = Math.min(40, 460 / ((xmax - xmin) / xs), 520 / ((ymax - ymin) / ys));
    const m = 24, W = (xmax - xmin) / xs * u + 2 * m, H = (ymax - ymin) / ys * u + 2 * m;
    const X = x => m + (x - xmin) / xs * u, Y = y => H - m - (y - ymin) / ys * u;
    const ax = X(Math.min(Math.max(0, xmin), xmax)), ay = Y(Math.min(Math.max(0, ymin), ymax));
    let o = '';
    if (d.grid !== false) {
      for (let k = 0; k <= (xmax - xmin) / xs * 5 + 1e-9; k++)
        o += line(m + k * u / 5, m, m + k * u / 5, H - m, `stroke="${k % 5 ? '#ddd' : '#999'}" stroke-width="${k % 5 ? .5 : .8}"`);
      for (let k = 0; k <= (ymax - ymin) / ys * 5 + 1e-9; k++)
        o += line(m, H - m - k * u / 5, W - m, H - m - k * u / 5, `stroke="${k % 5 ? '#ddd' : '#999'}" stroke-width="${k % 5 ? .5 : .8}"`);
    }
    o += line(m - 8, ay, W - m + 14, ay, 'stroke="#000" stroke-width="1.5"') + arrow(W - m + 18, ay, 1, 0);
    o += line(ax, H - m + 8, ax, m - 14, 'stroke="#000" stroke-width="1.5"') + arrow(ax, m - 18, 0, -1);
    const xn = d.xname ?? 'x', yn = d.yname ?? 'y', long = xn.length > 2;
    o += (long ? text(W - m, ay + 32, xn, 'end', 13) : text(W - m + 18, ay - 8, xn, 'middle', 14)) + text(ax + 10, m - 12, yn, 'start', yn.length > 2 ? 13 : 14);
    if (d.numbers !== false) {
      for (let v = Math.ceil(xmin / xs) * xs; v <= xmax + 1e-9; v += xs)
        if (Math.abs(v) > 1e-9) o += line(X(v), ay - 3, X(v), ay + 3) + text(X(v), ay + 15, f(v), 'middle', 11);
      for (let v = Math.ceil(ymin / ys) * ys; v <= ymax + 1e-9; v += ys)
        if (Math.abs(v) > 1e-9) o += line(ax - 3, Y(v), ax + 3, Y(v)) + text(ax - 6, Y(v) + 4, f(v), 'end', 11);
      o += text(ax - 6, ay + 15, '0', 'end', 11);
    }
    const colors = ['#000', '#1d4ed8', '#b91c1c', '#15803d'];
    const id = 'c' + Math.random().toString(36).slice(2);
    o += `<clipPath id="${id}"><rect x="${m}" y="${m}" width="${f(W - 2 * m)}" height="${f(H - 2 * m)}"/></clipPath>`;
    lines(d.fns).forEach((src, k) => {
      let fx;
      try { fx = compile(src); } catch (e) { o += text(m, m + 14 + k * 16, e.message, 'start', 12, 'fill="#b00"'); return; }
      let path = '', pen = false, prev = 0;
      for (let i = 0; i <= 800; i++) {
        const x = xmin + (xmax - xmin) * i / 800, y = fx(x);
        if (!isFinite(y) || Math.abs(y - prev) > (ymax - ymin) * 2 && pen) { pen = false; if (!isFinite(y)) continue; }
        const py = Math.max(-2000, Math.min(2000, Y(y)));
        path += (pen ? 'L' : 'M') + f(X(x)) + ' ' + f(py);
        pen = true; prev = y;
      }
      o += `<path d="${path}" fill="none" stroke="${colors[k % 4]}" stroke-width="2" clip-path="url(#${id})"/>`;
    });
    // points: "1,2 A" ; "join" joins the points in order
    const pts = lines(d.points).map(l => l.match(/^\(?\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)?\s*(.*)$/)).filter(Boolean);
    if (d.join && pts.length > 1)
      o += `<polyline points="${pts.map(p => f(X(+p[1])) + ',' + f(Y(+p[2]))).join(' ')}" fill="none" stroke="#000" stroke-width="1.8"/>`;
    pts.forEach(p => {
      o += `<circle cx="${f(X(+p[1]))}" cy="${f(Y(+p[2]))}" r="3.2"/>`;
      if (p[3]) o += text(X(+p[1]) + 6, Y(+p[2]) - 6, p[3], 'start', 13);
    });
    return svg(f(W + 10), f(long ? Math.max(H, ay + 38) : H), o);
  }

  // ---- statistics ----
  function parseData(src) {
    return lines(src).map(l => {
      const m = l.match(/^(.*?)\s*[:=]\s*(-?[\d.]+)$/);
      if (!m) return null;
      const r = m[1].match(/^(-?[\d.]+)\s*-\s*(-?[\d.]+)$/);
      return { label: m[1], value: Math.max(0, +m[2] || 0), lo: r ? +r[1] : null, hi: r ? +r[2] : null };
    }).filter(Boolean);
  }

  function stats(d) {
    const rows = parseData(d.data);
    if (!rows.length) return svg(420, 40, text(210, 25, 'දත්ත "නම: අගය" ලෙස ලියන්න'));
    if (d.kind === 'pie') return pie(rows);
    const classed = rows.every(r => r.lo !== null);
    if (d.kind !== 'bar' && !classed) return svg(460, 40, text(230, 25, 'මේ ප්‍රස්තාරයට පන්ති ප්‍රාන්තර ඕනේ. උදා: 0-10: 5'));
    let cum = 0;
    const vals = rows.map(r => d.kind === 'ogive' ? (cum += r.value) : r.value);
    const max = Math.max(...vals, 1);
    const mag = Math.pow(10, Math.floor(Math.log10(max / 8)));
    const step = [1, 2, 5, 10].map(k => k * mag).find(s => s >= max / 8);
    const top = Math.ceil(max / step) * step;
    const W = 500, H = 340, l = 55, r = 15, t = 20, b = 55, pw = W - l - r, ph = H - t - b;
    const Y = v => t + ph - v / top * ph;
    const n = rows.length, slot = pw / (n + (d.kind === 'bar' ? 0 : 1));
    let o = '';
    for (let v = 0; v <= top + 1e-9; v += step / 5) {
      const major = Math.abs(v / step - Math.round(v / step)) < 1e-6;
      o += line(l, Y(v), W - r, Y(v), `stroke="${major ? '#999' : '#e2e2e2'}" stroke-width=".7"`);
      if (major) o += text(l - 6, Y(v) + 4, f(v), 'end', 11);
    }
    if (d.kind === 'bar') {
      rows.forEach((row, i) => {
        o += `<rect x="${f(l + i * slot + slot * .2)}" y="${f(Y(row.value))}" width="${f(slot * .6)}" height="${f(row.value / top * ph)}" fill="#cbd5e1" stroke="#000"/>`;
        o += text(l + i * slot + slot / 2, t + ph + 16, row.label, 'middle', 12);
      });
    } else {
      // class boundaries on the x axis (half a slot of space on each side)
      const bx = i => l + slot / 2 + i * slot;
      for (let i = 0; i <= n; i++) o += text(bx(i), t + ph + 16, i < n ? rows[i].lo : rows[n - 1].hi, 'middle', 11) + line(bx(i), t + ph, bx(i), t + ph + 4);
      let pts = [];
      if (d.kind === 'histogram') rows.forEach((row, i) => {
        o += `<rect x="${f(bx(i))}" y="${f(Y(row.value))}" width="${f(slot)}" height="${f(row.value / top * ph)}" fill="#cbd5e1" stroke="#000"/>`;
      });
      if (d.kind === 'polygon') pts = [[bx(0) - slot / 2, 0], ...rows.map((row, i) => [bx(i) + slot / 2, row.value]), [bx(n) + slot / 2, 0]];
      if (d.kind === 'ogive') pts = [[bx(0), 0], ...vals.map((v, i) => [bx(i + 1), v])];
      if (pts.length) {
        let path = `M${f(pts[0][0])} ${f(Y(pts[0][1]))}`;
        // the ogive is a smooth curve that never dips (monotone cubic); the polygon is straight lines
        const sl = pts.slice(1).map((p, i) => p[1] - pts[i][1]);
        const tan = pts.map((_, i) => i === 0 ? sl[0] : i === sl.length ? sl[i - 1] : sl[i - 1] * sl[i] > 0 ? 2 * sl[i - 1] * sl[i] / (sl[i - 1] + sl[i]) : 0);
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], w = (x1 - x0) / 3;
          path += d.kind === 'ogive'
            ? `C${f(x0 + w)} ${f(Y(y0 + tan[i - 1] / 3))} ${f(x1 - w)} ${f(Y(y1 - tan[i] / 3))} ${f(x1)} ${f(Y(y1))}`
            : `L${f(x1)} ${f(Y(y1))}`;
        }
        o += `<path d="${path}" fill="none" stroke="#000" stroke-width="1.8"/>`;
        pts.forEach(p => { o += `<circle cx="${f(p[0])}" cy="${f(Y(p[1]))}" r="3"/>`; });
      }
    }
    o += line(l, t - 8, l, t + ph, 'stroke="#000" stroke-width="1.5"') + line(l, t + ph, W - r, t + ph, 'stroke="#000" stroke-width="1.5"');
    o += text(l + pw / 2, H - 10, d.xlabel || '', 'middle', 13);
    o += text(14, t + ph / 2, d.ylabel || '', 'middle', 13, `transform="rotate(-90 14 ${t + ph / 2})"`);
    return svg(W, H, o);
  }

  function pie(rows) {
    const total = rows.reduce((s, r) => s + r.value, 0) || 1;
    let a = -Math.PI / 2, o = '';
    const cx = 250, cy = 170, R = 120, fills = ['#fff', '#cbd5e1', '#f1f5f9', '#94a3b8'];
    rows.forEach((row, i) => {
      const b = a + row.value / total * 2 * Math.PI, mid = (a + b) / 2;
      if (row.value >= total) o += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="#000"/>`;
      else o += `<path d="M${cx} ${cy}L${f(cx + R * Math.cos(a))} ${f(cy + R * Math.sin(a))}A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f(cx + R * Math.cos(b))} ${f(cy + R * Math.sin(b))}Z" fill="${fills[i % 4]}" stroke="#000"/>`;
      const side = Math.cos(mid) >= 0 ? 'start' : 'end';
      o += text(cx + (R + 12) * Math.cos(mid), cy + (R + 16) * Math.sin(mid) + 4, `${row.label} (${f(row.value / total * 360)}°)`, side, 12);
      a = b;
    });
    return svg(500, 345, o);
  }

  // ---- number line: "(-2,3]", "[1,inf)", "4" ----
  function numberline(d) {
    const min = Math.round(num(d.min, -5)), max = Math.round(num(d.max, 5));
    if (!(max > min) || max - min > 60) return svg(420, 40, text(210, 25, 'අගයන් පරීක්ෂා කරන්න'));
    const W = 520, X = v => 30 + (v - min) / (max - min) * 460;
    const items = lines(d.items);
    const H = 50 + items.length * 18, y = H - 28;
    let o = line(12, y, 508, y, 'stroke="#000" stroke-width="1.5"') + arrow(512, y, 1, 0) + arrow(8, y, -1, 0);
    for (let v = min; v <= max; v++) o += line(X(v), y - 5, X(v), y + 5) + text(X(v), y + 20, v, 'middle', 12);
    const dot = (v, yy, closed) => `<circle cx="${f(X(v))}" cy="${yy}" r="4.5" fill="${closed ? '#000' : '#fff'}" stroke="#000" stroke-width="1.6"/>`;
    items.forEach((s, i) => {
      const yy = y - 16 - i * 18, m = s.match(/^([[(])\s*([^,]+),\s*([^\])]+)([\])])$/);
      if (m) {
        const lo = /inf|∞/.test(m[2]) ? null : +m[2], hi = /inf|∞/.test(m[3]) ? null : +m[3];
        const x1 = lo === null ? 12 : X(lo), x2 = hi === null ? 508 : X(hi);
        o += line(x1, yy, x2, yy, 'stroke="#000" stroke-width="3"');
        o += lo === null ? arrow(8, yy, -1, 0) : dot(lo, yy, m[1] === '[');
        o += hi === null ? arrow(512, yy, 1, 0) : dot(hi, yy, m[4] === ']');
      } else if (s !== '' && !isNaN(+s)) o += dot(+s, y, true);
    });
    return svg(W, H, o);
  }

  // ---- free geometry sketch ----
  const shapes = Object.create(null); // extra symbols registered by sketch.js
  function geometry(d, editing) {
    const W = 500, H = 340;
    let o = '';
    if (editing) for (let x = 20; x < W; x += 20) for (let y = 20; y < H; y += 20) o += `<circle cx="${x}" cy="${y}" r="1" fill="#bbb"/>`;
    for (const s of d.shapes || []) {
      if (shapes[s.t]) { o += shapes[s.t](s, d.shapes); continue; }
      const [ax, ay, bx, by, cx, cy] = (s.p || []).map(Number);
      const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
      if (s.t === 'seg' || s.t === 'dash') o += line(ax, ay, bx, by, `stroke="#000" stroke-width="1.6"${s.t === 'dash' ? ' stroke-dasharray="6 5"' : ''}`);
      if (s.t === 'arrow') o += line(ax, ay, bx, by, 'stroke="#000" stroke-width="1.6"') + arrow(bx, by, dx, dy);
      if (s.t === 'circle') o += `<circle cx="${ax}" cy="${ay}" r="${f(len)}" fill="none" stroke="#000" stroke-width="1.6"/>`;
      if (s.t === 'point') o += `<circle cx="${ax}" cy="${ay}" r="3.5"/>`;
      if (s.t === 'text') o += text(ax, ay + 5, s.s, 'middle', 15);
      if (s.t === 'parallel') { // arrow head mark in the middle of a line
        const mx = (ax + bx) / 2, my = (ay + by) / 2;
        o += arrow(mx + 5 * dx / len, my + 5 * dy / len, dx, dy);
      }
      if (s.t === 'tick') { // equal-length mark
        const mx = (ax + bx) / 2, my = (ay + by) / 2, nx = -dy / len * 7, ny = dx / len * 7;
        o += line(mx - nx, my - ny, mx + nx, my + ny, 'stroke="#000" stroke-width="1.6"');
      }
      if (s.t === 'angle' || s.t === 'right') { // vertex first, then one point on each arm
        const u = [bx - ax, by - ay], v = [cx - ax, cy - ay];
        const lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
        const a = [u[0] / lu, u[1] / lu], b = [v[0] / lv, v[1] / lv];
        if (s.t === 'right') {
          const k = 14;
          o += `<polyline points="${f(ax + a[0] * k)},${f(ay + a[1] * k)} ${f(ax + (a[0] + b[0]) * k)},${f(ay + (a[1] + b[1]) * k)} ${f(ax + b[0] * k)},${f(ay + b[1] * k)}" fill="none" stroke="#000"/>`;
        } else {
          const r = 24, sweep = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
          o += `<path d="M${f(ax + a[0] * r)} ${f(ay + a[1] * r)}A${r} ${r} 0 0 ${sweep} ${f(ax + b[0] * r)} ${f(ay + b[1] * r)}" fill="none" stroke="#000"/>`;
          if (s.s) {
            let mx = a[0] + b[0], my = a[1] + b[1];
            const l = Math.hypot(mx, my) || 1;
            // narrow angles need the label further out to clear both arms
            const far = Math.min(85, Math.max(40, 20 / Math.max(.05, Math.sqrt(1 - Math.min(1, l * l / 4)))));
            o += text(ax + mx / l * far, ay + my / l * far + 5, s.s, 'middle', 13);
          }
        }
      }
    }
    return svg(W, H, o);
  }

  window.Graphs = { plane, stats, numberline, geometry, compile, esc, shapes, helpers: { line, text, arrow, svg, f } };
})();
