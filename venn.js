// Venn diagrams: every arrangement of one, two or three sets
(function () {
  const esc = Graphs.esc;
  // circles: [cx, cy, r] in the order A, B, C.  names: label positions.
  // regions: key = the sets the region lies inside ('out' = none): [x, y, characters per line, label]
  const KINDS = {
    one: { title: 'තනි කුලකය', n: 1, h: 300, circles: [[250, 150, 95]], names: [[165, 70]],
      regions: { A: [250, 150, 16, 'A'], out: [430, 255, 10] } },
    two: { title: 'ඡේදනය වන', n: 2, h: 300, circles: [[195, 155, 90], [305, 155, 90]], names: [[125, 72], [375, 72]],
      regions: { A: [153, 155, 9], B: [347, 155, 9], AB: [250, 155, 6], out: [435, 262, 9] } },
    disjoint: { title: 'වියුක්ත', n: 2, h: 300, circles: [[145, 155, 80], [355, 155, 80]], names: [[80, 78], [420, 78]],
      regions: { A: [145, 155, 14, 'A'], B: [355, 155, 14, 'B'], out: [250, 255, 12] } },
    subset: { title: 'A ⊂ B උපකුලකය', n: 2, h: 300, circles: [[220, 165, 52], [250, 150, 112]], names: [[220, 107], [365, 72]],
      regions: { AB: [220, 165, 9, 'A'], B: [312, 150, 8], out: [435, 262, 9] } },
    equal: { title: 'A = B සමාන', n: 2, h: 300, circles: [[250, 150, 95], [250, 150, 95]], names: [[160, 65]], joined: true,
      regions: { AB: [250, 150, 16, 'A = B'], out: [430, 255, 10] } },
    three: { title: 'කුලක 3ක් ඡේදනය', n: 3, h: 345, circles: [[195, 135, 90], [305, 135, 90], [250, 225, 90]], names: [[112, 66], [388, 66], [355, 300]],
      regions: { A: [153, 118, 8], B: [347, 118, 8], C: [250, 275, 11], AB: [250, 95, 6], AC: [196, 192, 5], BC: [304, 192, 5], ABC: [250, 163, 6], out: [440, 305, 8] } },
    disjoint3: { title: 'කුලක 3ක් වියුක්ත', n: 3, h: 300, circles: [[105, 150, 65], [250, 150, 65], [395, 150, 65]], names: [[55, 85], [200, 85], [345, 85]],
      regions: { A: [105, 150, 11, 'A'], B: [250, 150, 11, 'B'], C: [395, 150, 11, 'C'], out: [250, 255, 16] } },
    chain: { title: 'A ⊂ B ⊂ C', n: 3, h: 345, circles: [[215, 190, 40], [230, 182, 84], [250, 172, 132]], names: [[215, 143], [230, 92], [388, 80]],
      regions: { ABC: [215, 190, 7, 'A'], BC: [284, 182, 6], C: [347, 172, 7], out: [440, 305, 8] } },
    inside: { title: 'C තුළ A, B වියුක්ත', n: 3, h: 345, circles: [[195, 180, 46], [305, 180, 46], [250, 172, 132]], names: [[195, 127], [305, 127], [388, 80]],
      regions: { AC: [195, 180, 8, 'A'], BC: [305, 180, 8, 'B'], C: [250, 262, 14], out: [440, 305, 8] } },
    insideMeet: { title: 'C තුළ A, B ඡේදනය', n: 3, h: 345, circles: [[215, 180, 58], [285, 180, 58], [250, 172, 132]], names: [[185, 120], [315, 120], [388, 80]],
      regions: { AC: [188, 180, 6, 'A පමණක්'], BC: [312, 180, 6, 'B පමණක්'], ABC: [250, 180, 5, 'A∩B'], C: [250, 270, 14], out: [440, 305, 8] } },
    line: { title: 'A∩B, B∩C පමණක්', n: 3, h: 300, circles: [[140, 155, 75], [250, 155, 75], [360, 155, 75]], names: [[75, 85], [250, 70], [425, 85]],
      regions: { A: [112, 155, 8], AB: [195, 155, 4], B: [250, 155, 6], BC: [305, 155, 4], C: [388, 155, 8], out: [435, 265, 9] } },
    pairAndOne: { title: 'A∩B සහ C වියුක්ත', n: 3, h: 300, circles: [[115, 155, 70], [205, 155, 70], [385, 155, 70]], names: [[55, 88], [265, 88], [325, 88]],
      regions: { A: [85, 155, 6], AB: [160, 155, 4], B: [235, 155, 6], C: [385, 155, 11, 'C'], out: [295, 262, 12] } }
  };

  // operations that can be shaded in one click; h = the letters the region is inside
  const OPS = [
    [1, 'A', h => h('A')], [1, "A'", h => !h('A')],
    [2, 'B', h => h('B')], [2, "B'", h => !h('B')],
    [2, 'A∩B', h => h('A') && h('B')], [2, 'A∪B', h => h('A') || h('B')],
    [2, "(A∩B)'", h => !(h('A') && h('B'))], [2, "(A∪B)'", h => !(h('A') || h('B'))],
    [2, "A∩B'", h => h('A') && !h('B')], [2, "A'∩B", h => !h('A') && h('B')],
    [3, 'C', h => h('C')], [3, "C'", h => !h('C')],
    [3, 'A∩C', h => h('A') && h('C')], [3, 'B∩C', h => h('B') && h('C')],
    [3, 'A∩B∩C', h => h('A') && h('B') && h('C')], [3, 'A∪B∪C', h => h('A') || h('B') || h('C')],
    [3, "(A∪B∪C)'", h => !(h('A') || h('B') || h('C'))],
    [3, 'A∩(B∪C)', h => h('A') && (h('B') || h('C'))], [3, 'A∪(B∩C)', h => h('A') || (h('B') && h('C'))],
    [3, "(A∪B)∩C'", h => (h('A') || h('B')) && !h('C')]
  ];

  const kindOf = d => KINDS[d.kind] || KINDS.two;
  const nameList = d => String(d.names || 'A,B,C').split(',').map(s => s.trim());
  const withNames = (s, d) => { const n = nameList(d); return s.replace(/[ABC]/g, c => n['ABC'.indexOf(c)] || c); };

  function regionLabel(d, key) {
    if (key === 'out') return 'කුලක වලින් පිටත';
    const k = kindOf(d);
    return withNames(k.regions[key][3] || key.split('').join('∩') + (key.length < k.n ? ' පමණක්' : ''), d);
  }

  function shadeFor(d, test) {
    const shade = {};
    Object.keys(kindOf(d).regions).forEach(key => {
      if (test(c => key !== 'out' && key.includes(c))) shade[key] = true;
    });
    return shade;
  }

  // break a list of elements after commas / spaces
  function wrap(s, max) {
    const out = [''];
    (String(s).match(/[^,\s]+,?\s*/g) || []).forEach(w => {
      const last = out[out.length - 1];
      if (last && (last + w).trim().length > max) out.push(w); else out[out.length - 1] += w;
    });
    return out.map(x => x.trim()).filter(Boolean);
  }

  function draw(d) {
    const k = kindOf(d), W = 500, H = k.h, id = 'v' + Math.random().toString(36).slice(2);
    const shade = d.shade || {}, vals = d.values || {}, names = nameList(d);
    const circ = (c, extra) => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" ${extra}/>`;
    const text = (x, y, s, size, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}">${esc(s)}</text>`;
    let defs = '', o = '';
    Object.keys(k.regions).forEach(key => {
      if (!shade[key]) return;
      const inside = key === 'out' ? [] : key.split('').map(c => 'ABC'.indexOf(c));
      const outside = k.circles.filter((_, i) => !inside.includes(i));
      defs += `<mask id="${id}${key}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${outside.map(c => circ(c, 'fill="#000"')).join('')}</mask>`;
      let fill = `<rect x="15" y="15" width="470" height="${H - 30}" fill="#b6c2d2" mask="url(#${id}${key})"/>`;
      inside.forEach(i => {
        defs += `<clipPath id="${id}${key}${i}">${circ(k.circles[i], '')}</clipPath>`;
        fill = `<g clip-path="url(#${id}${key}${i})">${fill}</g>`;
      });
      o += fill;
    });
    o = `<defs>${defs}</defs>${o}<rect x="15" y="15" width="470" height="${H - 30}" fill="none" stroke="#000" stroke-width="1.5"/>`;
    o += text(26, 36, d.universal ?? 'ε', 16, 'start');
    k.circles.forEach(c => { o += circ(c, 'fill="none" stroke="#000" stroke-width="1.5"'); });
    k.names.forEach((p, i) => { o += text(p[0], p[1], k.joined ? `${names[0] || ''} = ${names[1] || ''}` : names[i] || '', 15); });
    Object.entries(k.regions).forEach(([key, [x, y, max]]) => {
      if (!vals[key]) return;
      const rows = wrap(vals[key], max);
      rows.forEach((r, i) => { o += text(x, y + 5 + (i - (rows.length - 1) / 2) * 17, r, 14); });
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${o}</svg>`;
  }

  window.Venn = { KINDS, OPS, draw, kindOf, regionLabel, shadeFor, withNames };
})();
