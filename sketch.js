// Geometry drawing pad: extra shapes, tool list and ready-made figures
(function () {
  const { line, text } = Graphs.helpers;
  const S = 'fill="none" stroke="#000" stroke-width="1.6"';
  const R = Graphs.shapes;
  const box = s => { const [ax, ay, bx, by] = s.p.map(Number); return [Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax), Math.abs(by - ay)]; };
  const middle = (s, [x, y, w, h]) => s.s ? text(x + w / 2, y + h / 2 + 5, s.s) : '';

  R.lead = s => { // thin pointer line; the text sits at the second point
    const [ax, ay, bx, by] = s.p.map(Number), side = bx >= ax ? 1 : -1;
    return line(ax, ay, bx, by, 'stroke="#000" stroke-width="1"') + (s.s ? text(bx + 4 * side, by + 5, s.s, side > 0 ? 'start' : 'end', 13) : '');
  };
  R.rect = s => { const b = box(s); return `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" ${S}/>` + middle(s, b); };
  R.ellipse = s => { const b = box(s); return `<ellipse cx="${b[0] + b[2] / 2}" cy="${b[1] + b[3] / 2}" rx="${b[2] / 2}" ry="${b[3] / 2}" ${S}/>` + middle(s, b); };

  // [id, label, number of clicks]
  const TOOLS = [['seg', 'රේඛාව', 2], ['dash', 'කඩ ඉර', 2], ['arrow', 'ඊතලය', 2], ['circle', 'වෘත්තය', 2], ['ellipse', 'ඉලිප්සය', 2], ['rect', 'සෘජුකෝණාස්‍රය', 2],
    ['point', 'ලක්ෂ්‍යය', 1], ['text', 'අකුරු', 1], ['angle', 'කෝණය', 3], ['right', 'සෘජු කෝණය', 3], ['parallel', 'සමාන්තර ලකුණ', 2], ['tick', 'සමාන දිග', 2],
    ['lead', 'නම් කරන ඉර', 2], ['move', '✥ ගෙනියන්න', 2], ['erase', '✕ එකක් මකන්න', 1]];

  // ---- ready-made figures, built from the same shapes so they can be edited ----
  const mk = (t, p, s = '') => ({ t, p, s });
  const poly = (...q) => q.map((a, i) => mk('seg', [...a, ...q[(i + 1) % q.length]]));
  const names = list => list.map(([s, x, y]) => mk('text', [x, y], s));
  const A = [250, 60], B = [110, 270], C = [390, 270];
  const READY = [
    ['ත්‍රිකෝණය', [...poly(A, B, C), ...names([['A', 250, 42], ['B', 92, 278], ['C', 408, 278]])]],
    ['සෘජුකෝණී ත්‍රිකෝණය', [...poly([130, 70], [130, 270], [390, 270]), mk('right', [130, 270, 130, 70, 390, 270]), ...names([['A', 130, 52], ['B', 112, 280], ['C', 408, 280]])]],
    ['සමද්විපාද ත්‍රිකෝණය', [...poly(A, B, C), mk('tick', [...A, ...B]), mk('tick', [...A, ...C]), ...names([['A', 250, 42], ['B', 92, 278], ['C', 408, 278]])]],
    ['සෘජුකෝණාස්‍රය', [mk('rect', [110, 90, 390, 250]), ...names([['A', 96, 78], ['B', 404, 78], ['C', 404, 264], ['D', 96, 264]])]],
    ['සමාන්තරාස්‍රය', [...poly([170, 90], [410, 90], [330, 250], [90, 250]), mk('parallel', [170, 90, 410, 90]), mk('parallel', [90, 250, 330, 250]), ...names([['A', 158, 76], ['B', 424, 76], ['C', 342, 266], ['D', 76, 264]])]],
    ['ත්‍රපීසියම', [...poly([180, 90], [330, 90], [410, 250], [90, 250]), mk('parallel', [180, 90, 330, 90]), mk('parallel', [90, 250, 410, 250]), ...names([['A', 168, 76], ['B', 342, 76], ['C', 424, 264], ['D', 76, 264]])]],
    ['සමාන්තර රේඛා සහ තීර්යක් රේඛාව', [mk('seg', [80, 120, 420, 120]), mk('seg', [80, 220, 420, 220]), mk('seg', [170, 300, 330, 40]), mk('parallel', [80, 120, 240, 120]), mk('parallel', [80, 220, 180, 220])]],
    ['වෘත්තය සහ අරය', [mk('circle', [250, 170, 370, 170]), mk('point', [250, 170]), mk('seg', [250, 170, 370, 170]), ...names([['O', 238, 158], ['r', 310, 156]])]],
    ['ජ්‍යායට අඳින ලම්බය', [mk('circle', [250, 160, 250, 40]), mk('point', [250, 160]), mk('seg', [154, 232, 346, 232]), mk('seg', [250, 160, 250, 232]), mk('right', [250, 232, 250, 160, 346, 232]), ...names([['O', 236, 150], ['A', 140, 242], ['B', 360, 242], ['M', 250, 248]])]],
    ['කේන්ද්‍ර කෝණය සහ පරිධි කෝණය', [mk('circle', [250, 170, 250, 50]), mk('point', [250, 170]), mk('seg', [250, 170, 154, 242]), mk('seg', [250, 170, 346, 242]), mk('seg', [250, 50, 154, 242]), mk('seg', [250, 50, 346, 242]), ...names([['O', 250, 154], ['P', 250, 34], ['A', 140, 254], ['B', 360, 254]])]],
    ['වෘත්ත චතුරස්‍රය', [mk('circle', [250, 170, 370, 170]), ...poly([178, 74], [346, 98], [322, 266], [154, 242]), ...names([['A', 168, 60], ['B', 360, 90], ['C', 334, 282], ['D', 140, 254]])]],
    ['ස්පර්ශකය', [mk('circle', [200, 170, 200, 70]), mk('point', [200, 170]), mk('seg', [80, 270, 440, 270]), mk('seg', [200, 170, 200, 270]), mk('right', [200, 270, 200, 170, 440, 270]), mk('seg', [200, 170, 400, 270]), ...names([['O', 188, 158], ['T', 200, 288], ['P', 400, 288]])]],
    ['ඝනකාභය', [mk('rect', [110, 130, 330, 270]), mk('seg', [110, 130, 170, 80]), mk('seg', [330, 130, 390, 80]), mk('seg', [330, 270, 390, 220]), mk('seg', [170, 80, 390, 80]), mk('seg', [390, 80, 390, 220]), mk('dash', [110, 270, 170, 220]), mk('dash', [170, 220, 390, 220]), mk('dash', [170, 80, 170, 220])]],
    ['සිලින්ඩරය', [mk('ellipse', [170, 50, 330, 100]), mk('ellipse', [170, 235, 330, 285]), mk('seg', [170, 75, 170, 260]), mk('seg', [330, 75, 330, 260]), mk('dash', [250, 75, 330, 75]), ...names([['r', 290, 62], ['h', 346, 168]])]],
    ['කේතුව', [mk('ellipse', [150, 235, 350, 285]), mk('seg', [250, 50, 150, 258]), mk('seg', [250, 50, 350, 258]), mk('dash', [250, 50, 250, 260]), mk('dash', [250, 260, 350, 260]), ...names([['h', 238, 170], ['r', 300, 248], ['l', 316, 150]])]]
  ];

  // index of the shape nearest to a click, or -1
  function nearest(shapes, x, y) {
    let best = -1, bd = 25;
    shapes.forEach((s, i) => {
      const [ax, ay, bx, by] = s.p;
      let d;
      if (s.t === 'circle') d = Math.abs(Math.hypot(x - ax, y - ay) - Math.hypot(bx - ax, by - ay));
      else if (s.t === 'rect') { // distance to the outline
        const [l, t, w, h] = box(s), out = Math.hypot(Math.max(l - x, 0, x - l - w), Math.max(t - y, 0, y - t - h));
        d = out || Math.min(x - l, l + w - x, y - t, t + h - y);
      } else if (s.t === 'ellipse') {
        const [l, t, w, h] = box(s), a = w / 2 || 1, b = h / 2 || 1;
        d = Math.abs(Math.hypot((x - l - a) / a, (y - t - b) / b) - 1) * Math.min(a, b);
      } else if (s.p.length !== 4) d = Math.hypot(x - ax, y - ay);
      else {
        const l2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2));
        d = Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
      }
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  }

  window.Sketch = { TOOLS, READY, nearest };
})();
