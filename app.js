(function () {
  const $ = id => document.getElementById(id);
  const esc = Graphs.esc;
  const KEY = 'ganitha-paper-v1';
  const FONTS = ['Noto Sans Sinhala', 'Noto Serif Sinhala', 'Abhaya Libre', 'Yaldevi', 'Gemunu Libre', 'Stick No Bills', 'Iskoola Pota', 'Times New Roman', 'Arial'];

  const TYPES = {
    question: { name: 'ප්‍රශ්නයක්', make: () => ({ text: '', marks: '', answer: '' }) },
    mcq: { name: 'බහුවරණ', make: () => ({ text: '', options: '\n\n\n', correct: '', cols: '2' }) },
    text: { name: 'පාඨ / මාතෘකා', make: () => ({ text: '', align: 'left', bold: false }) },
    equation: { name: 'සමීකරණ', make: () => ({ latex: 'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}' }) },
    plane: { name: 'x-y ප්‍රස්තාරය', make: () => ({ xname: 'x', yname: 'y', xmin: -5, xmax: 5, ymin: -5, ymax: 5, xstep: 1, ystep: 1, fns: 'x^2-4', points: '', grid: true, numbers: true, join: false, width: 70 }) },
    stats: { name: 'සංඛ්‍යාන', make: () => ({ kind: 'histogram', data: '0-10: 4\n10-20: 7\n20-30: 12\n30-40: 6\n40-50: 3', xlabel: 'ලකුණු', ylabel: 'සිසුන් ගණන', width: 80 }) },
    numberline: { name: 'සංඛ්‍යා රේඛාව', make: () => ({ min: -5, max: 5, items: '(-2,3]', width: 90 }) },
    venn: { name: 'කුලක (වෙන් රූප)', make: () => ({ kind: 'two', universal: 'ε', names: 'A,B,C', values: {}, shade: {}, width: 65 }) },
    geometry: { name: 'ජ්‍යාමිතික රූපය', make: () => ({ shapes: [], width: 70 }) },
    image: { name: 'පින්තූරයක්', make: () => ({ src: '', width: 60, pins: [] }) },
    table: { name: 'වගුව', make: () => ({ rows: 'x | -2 | -1 | 0 | 1 | 2\ny |  |  |  |  | ' }) },
    lines: { name: 'පිළිතුරු ඉරි', make: () => ({ count: 4 }) },
    pagebreak: { name: 'අලුත් පිටුව', make: () => ({}) }
  };

  const FIGURES = ['plane', 'stats', 'numberline', 'venn', 'geometry'];
  const HEADS = [['institute', 'ආයතනය / පන්තිය'], ['title', 'මාතෘකාව'], ['info', 'ශ්‍රේණිය, ගුරුවරයා, කාලය']];

  const blank = () => ({
    meta: { institute: 'ගණිත පන්තිය', title: 'ඇගයීම් ප්‍රශ්න පත්‍රය', grade: '11 ශ්‍රේණිය', time: 'කාලය: පැය 1', teacher: '', name: true, font: FONTS[0], size: 12, customFont: null,
      heads: {}, numAt: 'bottom-center', numStyle: 'n', runText: '', runAt: 'bottom-left', runSize: 10, skipFirst: false },
    blocks: []
  });

  function sample() {
    const d = blank();
    const add = (type, data) => d.blocks.push({ id: newId(), type, ...TYPES[type].make(), ...data });
    add('text', { text: 'සියලුම ප්‍රශ්න වලට පිළිතුරු සපයන්න.', bold: true });
    add('question', { text: '$x^2-5x+6=0$ සමීකරණය විසඳන්න.', marks: '3', answer: '$x=2$ හෝ $x=3$' });
    add('mcq', { text: '$\\frac{3}{4}+\\frac{1}{8}$ හි අගය කීයද?', options: '$\\frac{4}{12}$\n$\\frac{7}{8}$\n$\\frac{1}{2}$\n$\\frac{3}{32}$', correct: '2', cols: '4' });
    add('question', { text: 'පහත දැක්වෙන්නේ $y=x^2-4$ ප්‍රස්තාරයයි. එහි අවම අගය ලියන්න.', marks: '2', answer: '$-4$' });
    add('plane', { width: 55, ymax: 6 });
    return d;
  }

  const newId = () => Math.random().toString(36).slice(2, 10);
  let doc, selected = null;

  // Accept only the shapes we know, so a shared file cannot inject markup
  const isObj = v => !!v && typeof v === 'object';
  function cleanBlock(b) {
    if (!isObj(b) || !Object.hasOwn(TYPES, b.type)) return null;
    // papers saved before the set types existed only stored the number of sets
    if (b.type === 'venn' && !b.kind) b.kind = +b.sets === 3 ? 'three' : 'two';
    const c = { ...TYPES[b.type].make(), ...b, id: newId() };
    if (c.type === 'geometry') c.shapes = (Array.isArray(c.shapes) ? c.shapes : []).filter(s => s && Array.isArray(s.p) && s.p.length > 1);
    if (c.type === 'image') c.pins = (Array.isArray(c.pins) ? c.pins : []).filter(isObj);
    if (c.type === 'venn') { if (!isObj(c.values)) c.values = {}; if (!isObj(c.shade)) c.shade = {}; }
    return c;
  }
  function clean(d) {
    if (!d || !d.meta || !Array.isArray(d.blocks)) throw new Error('මේක මේ software එකේ file එකක් නෙවෙයි');
    const old = !isObj(d.meta.heads);
    d.meta = { ...blank().meta, ...d.meta };
    if (old) { d.meta.heads = {}; if (d.meta.customFont) d.meta.font = 'UserFont'; }
    d.blocks = d.blocks.map(cleanBlock).filter(Boolean);
    d.blocks.forEach(b => { // text size used to be a percentage
      if (b.type === 'text' && b.size) { if (+b.size !== 100) b.fs = Math.round((+d.meta.size || 12) * b.size / 100); delete b.size; }
    });
    return d;
  }

  try { doc = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { doc = sample(); }

  let warned = false;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(doc)); }
    catch (e) {
      if (!warned) { warned = true; alert('Auto-save කරන්න ඉඩ මදි (පින්තූර ලොකුයි). "Save" ඔබලා file එකක් විදිහට තියාගන්න.'); }
    }
  }

  // ---------- rendering the paper ----------
  const math = (latex, display) => {
    if (!window.MathLive) return `<code>${esc(latex)}</code>`;
    return MathLive.convertLatexToMarkup(latex, { mathstyle: display ? 'displaystyle' : 'textstyle' });
  };

  // text with $math$ and **bold**
  const rich = s => String(s || '').split(/(\$[^$\n]+\$)/).map(part =>
    part.length > 2 && part.startsWith('$') && part.endsWith('$')
      ? math(part.slice(1, -1))
      : esc(part).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')
  ).join('');

  const figure = (b, svg) => `<div class="figure" style="text-align:center"><div style="display:inline-block;width:${Math.min(100, Math.max(10, +b.width || 70))}%">${svg}</div></div>`;

  // picture with the names placed on it
  const picture = b => `<div class="pic"><img src="${esc(b.src)}" style="${+b.ratio ? `aspect-ratio:${+b.ratio}` : ''}" alt="" draggable="false">` +
    (b.pins || []).map(q => `<span class="pin" style="left:${+q.x || 0}%;top:${+q.y || 0}%">${esc(q.s)}</span>`).join('') + '</div>';

  const family = f => (f === 'UserFont' ? (doc.meta.customFont ? "'UserFont', " : '') : FONTS.includes(f) ? `'${f}', ` : '') + "'Noto Sans Sinhala', sans-serif";
  const pt = v => Math.min(120, Math.max(4, +v || 12));
  // own font / size of one part; empty = same as the paper
  const styleOf = o => (o && o.font ? `font-family:${family(o.font)};` : '') + (o && +o.fs ? `font-size:${pt(o.fs)}pt;` : '');
  const fontList = first => [...first, ...FONTS.map(x => [x, x]), ...(doc.meta.customFont ? [['UserFont', 'ඔබේ font එක']] : [])];

  // words inside figures have their own size
  function blockHTML(b, qno) {
    const html = blockBody(b, qno), k = +b.ts / 100;
    return FIGURES.includes(b.type) && k > 0 && k !== 1 ? html.replace(/font-size="([\d.]+)"/g, (_, n) => `font-size="${+(n * k).toFixed(1)}"`) : html;
  }

  function blockBody(b, qno) {
    const show = $('chkAnswers').checked;
    switch (b.type) {
      case 'question':
      case 'mcq': {
        let body = (b.marks ? `<span class="marks">(ලකුණු ${esc(b.marks)})</span>` : '') + (rich(b.text) || '<span class="hint">ප්‍රශ්නය ලියන්න…</span>');
        if (b.type === 'mcq') {
          const cols = ['1', '2', '4'].includes(String(b.cols)) ? b.cols : 2;
          body += `<div class="options" style="grid-template-columns:repeat(${cols},1fr)">` +
            String(b.options).split('\n').map((o, i) => `<div class="${show && +b.correct === i + 1 ? 'correct' : ''}">(${i + 1}) ${rich(o)}</div>`).join('') + '</div>';
        } else if (show && b.answer) body += `<div class="answer">${rich(b.answer)}</div>`;
        return `<div class="q"><span class="no">${qno}.</span><div class="body">${body}</div></div>`;
      }
      case 'text':
        return `<div style="text-align:${['left', 'center', 'right'].includes(b.align) ? b.align : 'left'};font-weight:${b.bold ? 700 : 400}">${rich(b.text) || '<span class="hint">පාඨය ලියන්න…</span>'}</div>`;
      case 'equation': return `<div class="eq" style="text-align:center">${math(b.latex, true)}</div>`;
      case 'plane': return figure(b, Graphs.plane(b));
      case 'stats': return figure(b, Graphs.stats(b));
      case 'numberline': return figure(b, Graphs.numberline(b));
      case 'venn': return figure(b, Venn.draw(b));
      case 'geometry': return figure(b, b.shapes.length ? Graphs.geometry(b) : '<span class="hint">දකුණු පැත්තේ රූපය අඳින්න</span>');
      case 'image':
        return figure(b, /^data:image\//.test(b.src) ? picture(b) : '<span class="hint">පින්තූරයක් තෝරන්න</span>');
      case 'table':
        return '<table class="data">' + String(b.rows).split('\n').map(r => '<tr>' + r.split('|').map(c => `<td>${rich(c.trim())}</td>`).join('') + '</tr>').join('') + '</table>';
      case 'lines': return `<div class="lines">${'<div></div>'.repeat(Math.min(40, Math.max(1, +b.count || 1)))}</div>`;
      case 'pagebreak': return '<div class="pagebreak">— අලුත් පිටුවක් —</div>';
    }
    return '';
  }

  // ---------- page number and name on every page ----------
  const PLACES = [['', 'නැහැ'], ['top-left', 'උඩ වම'], ['top-center', 'උඩ මැද'], ['top-right', 'උඩ දකුණ'], ['bottom-left', 'යට වම'], ['bottom-center', 'යට මැද'], ['bottom-right', 'යට දකුණ']];
  const NUMBERS = [['n', '1'], ['dash', '- 1 -'], ['word', 'පිටුව 1'], ['of', '1 / 5']];

  // the browser prints these through @page; the sheet on screen shows the first page's text
  function runners() {
    const m = doc.meta, place = v => PLACES.some(p => p[0] === v) ? v : '';
    const str = t => '"' + String(t).replace(/[\\"]/g, '\\$&').replace(/\s+/g, ' ') + '"';
    const num = { n: ['', ''], dash: ['- ', ' -'], word: ['පිටුව ', ''], of: ['', ' / '] }[m.numStyle] || ['', ''];
    const at = {};
    const put = (where, css, screen) => { if (where) (at[where] ||= []).push([css, screen]); };
    if (String(m.runText).trim()) put(place(m.runAt), str(m.runText), esc(m.runText));
    put(place(m.numAt), `${str(num[0])} counter(page) ${str(num[1])}${m.numStyle === 'of' ? ' counter(pages)' : ''}`, `${num[0]}1${num[1]}${m.numStyle === 'of' ? '…' : ''}`);
    const look = `font-family: ${family(m.font)}; font-size: ${pt(m.runSize || 10)}pt; white-space: nowrap;`;
    $('pageStyle').textContent = '@page {' + Object.entries(at).map(([k, v]) => `@${k} { content: ${v.map(x => x[0]).join(' "  |  " ')}; ${look} }`).join(' ') + '}' +
      (m.skipFirst ? ' @page :first {' + Object.keys(at).map(k => `@${k} { content: none; }`).join(' ') + '}' : '');
    return ['top', 'bottom'].map(side => `<div class="runner ${side}" style="font-size:${pt(m.runSize || 10)}pt">` +
      ['left', 'center', 'right'].map(x => `<span>${m.skipFirst ? '' : (at[`${side}-${x}`] || []).map(v => v[1]).join(' | ')}</span>`).join('') + '</div>').join('');
  }

  function render() {
    const m = doc.meta, sheet = $('sheet');
    sheet.style.fontFamily = family(m.font);
    sheet.style.fontSize = pt(m.size) + 'pt';
    let qno = 0;
    const h = k => styleOf(m.heads[k]);
    sheet.innerHTML = runners() + `<div class="paper-head${selected === 'head' ? ' selected' : ''}"><h1 style="${h('institute')}">${esc(m.institute)}</h1><h2 style="${h('title')}">${esc(m.title)}</h2>
      <div style="${h('info')}"><div class="meta"><span>${esc(m.grade)}</span><span>${esc(m.teacher)}</span><span>${esc(m.time)}</span></div>
      ${m.name ? '<div class="name">නම: ……………………………………………………</div>' : ''}</div></div>` +
      doc.blocks.map(b => {
        if (b.type === 'question' || b.type === 'mcq') qno++;
        return `<div class="block${b.id === selected ? ' selected' : ''}" data-id="${b.id}" style="${styleOf(b)}">${blockHTML(b, qno)}</div>`;
      }).join('');
    // remember each picture's shape so the page does not jump while it reloads
    sheet.querySelectorAll('.figure img').forEach(img => {
      const b = doc.blocks.find(x => x.id === img.closest('.block').dataset.id);
      if (!b.ratio) img.onload = () => { b.ratio = img.naturalWidth / img.naturalHeight; save(); };
    });
    save();
  }

  // ---------- form helpers ----------
  function field(parent, label, type, value, onChange, options) {
    const l = document.createElement('label');
    l.className = 'field';
    let el;
    if (type === 'textarea') { el = document.createElement('textarea'); el.rows = 4; }
    else if (type === 'select') {
      el = document.createElement('select');
      options.forEach(([v, t]) => el.add(new Option(t, v)));
    } else { el = document.createElement('input'); el.type = type; }
    if (type === 'checkbox') { el.checked = !!value; l.append(el, ' ' + label); }
    else { l.append(label, el); if (type !== 'file') el.value = value ?? ''; }
    el.addEventListener(type === 'select' || type === 'checkbox' || type === 'file' ? 'change' : 'input', () => {
      onChange(type === 'checkbox' ? el.checked : type === 'file' ? el.files[0] : el.value);
      render();
    });
    parent.append(l);
    return el;
  }

  function button(parent, label, onClick, cls) {
    const b = document.createElement('button');
    b.textContent = label;
    if (cls) b.className = cls;
    b.addEventListener('click', onClick);
    parent.append(b);
    return b;
  }

  const row = parent => { const d = document.createElement('div'); d.className = 'row'; d.style.justifyContent = 'flex-start'; parent.append(d); return d; };
  const hint = (parent, s) => { const p = document.createElement('p'); p.className = 'hint'; p.textContent = s; parent.append(p); };

  // textarea / input that supports Singlish and math insertion
  function richField(parent, label, b, key, type = 'textarea') {
    const el = field(parent, label, type, b[key], v => { b[key] = v; });
    el.dataset.rich = '1';
    let touched = false;
    el.addEventListener('focus', () => { touched = true; });
    const opener = open => () => {
      const at = touched ? [el.selectionStart, el.selectionEnd] : [el.value.length, el.value.length];
      open('', latex => { el.setSelectionRange(at[0], at[1]); insertAt(el, `$${latex}$`); });
    };
    const bar = row(parent);
    button(bar, '∑ ගණිත ප්‍රකාශනයක් දාන්න', opener(openMath));
    return el;
  }

  function insertAt(el, s) {
    el.setRangeText(s, el.selectionStart, el.selectionEnd, 'end');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
  }

  function readFile(file, cb) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => cb(r.result);
    r.readAsDataURL(file);
  }

  // font and size of one part of the paper
  function fontFields(box, o, figure) {
    const two = document.createElement('div'); two.className = 'two'; box.append(two);
    field(two, 'අකුරු වර්ගය', 'select', o.font || '', v => { o.font = v; }, fontList([['', 'පත්‍රයේ එකම']]));
    if (figure) {
      const el = field(two, 'රූපයේ අකුරු ප්‍රමාණය (%)', 'number', o.ts || 100, v => { o.ts = v; });
      el.min = 50; el.max = 300; el.step = 10;
    } else {
      const el = field(two, 'ප්‍රමාණය (pt)', 'number', o.fs || '', v => { o.fs = v; });
      el.min = 4; el.max = 120; el.placeholder = 'පත්‍රයේ එකම';
    }
  }

  function headEditor(box) {
    $('right').classList.remove('wide');
    const h = document.createElement('h3'); h.textContent = 'පත්‍රයේ ශීර්ෂය'; box.append(h);
    HEADS.forEach(([key, label]) => {
      const p = document.createElement('p'); p.className = 'part'; p.textContent = label; box.append(p);
      if (key !== 'info') field(box, 'වචන', 'text', doc.meta[key], v => { doc.meta[key] = v; renderSettings(); });
      fontFields(box, doc.meta.heads[key] ||= {});
    });
  }

  // ---------- block editor ----------
  function renderEditor() {
    const box = $('editor');
    box.innerHTML = '';
    if (selected === 'head') { headEditor(box); return; }
    const b = doc.blocks.find(x => x.id === selected);
    $('right').classList.toggle('wide', !!b && b.type === 'geometry');
    if (!b) { hint(box, 'වෙනස් කරන්න පත්‍රයේ කොටසක් click කරන්න. අලුතින් දාන්න වම් පැත්තේ button එකක් ඔබන්න.'); return; }
    const h = document.createElement('h3'); h.textContent = TYPES[b.type].name; box.append(h);
    const tools = row(box);
    const move = d => {
      const i = doc.blocks.indexOf(b), j = i + d;
      if (j < 0 || j >= doc.blocks.length) return;
      doc.blocks.splice(i, 1); doc.blocks.splice(j, 0, b); render(); scrollToSelected();
    };
    button(tools, '▲ උඩට', () => move(-1));
    button(tools, '▼ යටට', () => move(1));
    button(tools, 'Copy', () => {
      const c = { ...structuredClone(b), id: newId() };
      doc.blocks.splice(doc.blocks.indexOf(b) + 1, 0, c);
      select(c.id);
    });
    button(tools, 'මකන්න', () => {
      if (!confirm('මේ කොටස මකන්නද?')) return;
      doc.blocks.splice(doc.blocks.indexOf(b), 1); select(null);
    });

    button(tools, '★ Stock එකට', () => openStock(b));
    if (!['lines', 'pagebreak'].includes(b.type)) fontFields(box, b, FIGURES.includes(b.type));

    const set = key => v => { b[key] = v; };
    const f = (label, key, type = 'text', opts) => field(box, label, type, b[key], set(key), opts);
    const width = () => f('රූපයේ ප්‍රමාණය (%)', 'width', 'range').setAttribute('min', 20);

    if (b.type === 'question') {
      richField(box, 'ප්‍රශ්නය', b, 'text');
      f('ලකුණු', 'marks');
      richField(box, 'පිළිතුර (marking scheme)', b, 'answer');
    } else if (b.type === 'mcq') {
      richField(box, 'ප්‍රශ්නය', b, 'text');
      richField(box, 'වරණ (එක පේළියකට එකක්)', b, 'options');
      f('නිවැරදි වරණයේ අංකය', 'correct', 'number');
      f('තීරු ගණන', 'cols', 'select', [['1', '1'], ['2', '2'], ['4', '4']]);
      f('ලකුණු', 'marks');
    } else if (b.type === 'text') {
      richField(box, 'පාඨය (**තද අකුරු**)', b, 'text');
      f('පිහිටීම', 'align', 'select', [['left', 'වම'], ['center', 'මැද'], ['right', 'දකුණ']]);
      f('තද අකුරු', 'bold', 'checkbox');
    } else if (b.type === 'equation') {
      button(row(box), '✎ සමීකරණය වෙනස් කරන්න', () => openMath(b.latex, v => { b.latex = v; render(); }), 'primary');
    } else if (b.type === 'plane') {
      f('ශ්‍රිත (පේළියකට එකක්) උදා: 2x+1, x^2-4, sin(x)', 'fns', 'textarea');
      f('ලක්ෂ්‍ය (උදා: 2,3 A)', 'points', 'textarea');
      f('ලක්ෂ්‍ය රේඛාවෙන් යා කරන්න', 'join', 'checkbox');
      f('x අක්ෂයේ නම', 'xname'); f('y අක්ෂයේ නම', 'yname');
      [['x අවම', 'xmin'], ['x උපරිම', 'xmax'], ['y අවම', 'ymin'], ['y උපරිම', 'ymax'], ['x පරිමාණය', 'xstep'], ['y පරිමාණය', 'ystep']].forEach(([l, k]) => f(l, k, 'number'));
      f('කොටු (grid)', 'grid', 'checkbox');
      f('අංක පෙන්වන්න', 'numbers', 'checkbox');
      hint(box, 'හිස් ප්‍රස්තාර කඩදාසියක් ඕනේ නම් ශ්‍රිත කොටුව හිස් කරන්න. sin/cos/tan අංශක වලින්.');
      width();
    } else if (b.type === 'stats') {
      f('වර්ගය', 'kind', 'select', [['histogram', 'ජාල රේඛය'], ['polygon', 'සංඛ්‍යාත බහුඅස්‍රය'], ['ogive', 'සමුච්චිත සංඛ්‍යාත වක්‍රය'], ['bar', 'තීර ප්‍රස්තාරය'], ['pie', 'වට ප්‍රස්තාරය']]);
      f('දත්ත (නම: අගය)', 'data', 'textarea');
      f('x අක්ෂයේ නම', 'xlabel');
      f('y අක්ෂයේ නම', 'ylabel');
      hint(box, 'ජාල රේඛයට සමාන පළල ඇති පන්ති ප්‍රාන්තර භාවිතා කරන්න.');
      width();
    } else if (b.type === 'numberline') {
      f('ආරම්භය', 'min', 'number'); f('අවසානය', 'max', 'number');
      f('ප්‍රාන්තර / ලක්ෂ්‍ය (පේළියකට එකක්)', 'items', 'textarea');
      hint(box, '[ ] පිරුණු රවුම, ( ) හිස් රවුම. උදා: (-2,3]  [1,inf)  4');
      width();
    } else if (b.type === 'venn') {
      const kinds = document.createElement('div'); kinds.className = 'kinds'; box.append(kinds);
      Object.entries(Venn.KINDS).forEach(([id, k]) => {
        const btn = button(kinds, '', () => { b.kind = id; b.shade = {}; render(); renderEditor(); }, id === b.kind ? 'on' : '');
        btn.innerHTML = Venn.draw({ kind: id, universal: '' }) + `<span>${esc(k.title)}</span>`;
      });
      f('සර්වත්‍ර කුලකය', 'universal');
      f('කුලක නම් (කොමා වලින්)', 'names').addEventListener('change', renderEditor);
      const count = Venn.kindOf(b).n;
      hint(box, 'අඳුරු කරන්න — කර්මය ඔබන්න:');
      const ops = row(box);
      Venn.OPS.filter(op => op[0] <= count).forEach(([, label, test]) =>
        button(ops, Venn.withNames(label, b), () => { b.shade = Venn.shadeFor(b, test); render(); renderEditor(); }));
      button(ops, 'අඳුරු ඉවත් කරන්න', () => { b.shade = {}; render(); renderEditor(); });
      hint(box, 'හැම කොටසකටම ගණනක් හෝ අවයව ලියන්න (උදා: 5 හෝ 1, 2, 3). Tick එකෙන් ඒ කොටස අඳුරු වෙනවා.');
      Object.keys(Venn.kindOf(b).regions).forEach(k => {
        const name = Venn.regionLabel(b, k);
        field(box, name, 'text', b.values[k], v => { b.values[k] = v; });
        field(box, `${name} අඳුරු කරන්න`, 'checkbox', b.shade[k], v => { b.shade[k] = v; });
      });
      width();
    } else if (b.type === 'geometry') {
      sketchEditor(box, b);
      width();
    } else if (b.type === 'image') {
      field(box, 'පින්තූරයක් තෝරන්න', 'file', null, file => readFile(file, src => { b.src = src; b.ratio = 0; b.pins = []; render(); renderEditor(); })).accept = 'image/*';
      pinEditor(box, b);
      width();
    } else if (b.type === 'table') {
      richField(box, 'පේළි (කොටු | වලින් වෙන් කරන්න)', b, 'rows');
    } else if (b.type === 'lines') {
      f('ඉරි ගණන', 'count', 'number');
    }
  }

  // ---------- drawing pad ----------
  let lastTool = '';

  function sketchEditor(box, b) {
    const tools = Sketch.TOOLS;
    let tool = tools.find(t => t[0] === lastTool) || tools[0];
    let pending = [];
    const bar = document.createElement('div'); bar.className = 'tools'; box.append(bar);
    const help = document.createElement('p'); help.className = 'hint';
    help.style.minHeight = '3em'; // keeps the pad from moving under the pointer when the text wraps
    const setHelp = () => {
      const [id, , n] = tool, at = `(${pending.length / 2}/${n})`;
      help.textContent = id === 'erase' ? 'මකන්න ඕන දේ click කරන්න.'
        : id === 'move' ? `ගෙනියන දේ click කරලා, අලුත් තැන click කරන්න. ${at}`
        : id === 'text' ? 'මුලින් උඩ කොටුවේ අකුරු ලියලා, තැන click කරන්න.'
        : id === 'lead' ? `කොටස click කරලා, නම තියෙන්න ඕන තැන click කරන්න. ${at}`
        : id === 'circle' ? `කේන්ද්‍රය, ඊට පසු පරිධිය. ${at}`
        : id === 'rect' || id === 'ellipse' ? `විකර්ණයේ කෙළවරවල් දෙක click කරන්න. ${at}`
        : n === 1 ? 'තැන click කරන්න.'
        : n === 3 ? `මුලින් ශීර්ෂය, ඊට පසු බාහු දෙකේ ලක්ෂ්‍ය click කරන්න. ${at}`
        : `පටන් ගන්න තැන සහ ඉවර වෙන තැන click කරන්න. ${at}`;
    };
    tools.forEach(t => {
      const btn = button(bar, '', () => {
        tool = t; lastTool = t[0]; pending = [];
        bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === btn));
        setHelp(); draw();
      }, t === tool ? 'on' : '');
      btn.textContent = t[1];
    });
    const label = field(box, 'නම / අගය (උදා: A, 60°, 5cm)', 'text', '', () => {});
    box.append(help);
    const host = document.createElement('div');
    box.append(host);
    const done = p => {
      const id = tool[0];
      if (id === 'erase' || id === 'move') {
        const i = Sketch.nearest(b.shapes, p[0], p[1]);
        if (i < 0) return;
        if (id === 'erase') b.shapes.splice(i, 1);
        else {
          const dx = Math.round((p[2] - p[0]) / 10) * 10, dy = Math.round((p[3] - p[1]) / 10) * 10;
          b.shapes[i].p = b.shapes[i].p.map((v, k) => v + (k % 2 ? dy : dx));
        }
      } else {
        if (id === 'text' && !label.value) return;
        if (tool[2] === 2 && p[0] === p[2] && p[1] === p[3]) return;
        b.shapes.push({ t: id, p, s: label.value });
      }
      render();
    };
    const draw = () => {
      host.innerHTML = Graphs.geometry(b, true);
      const svg = host.firstChild;
      svg.id = 'geoPad';
      pending.forEach((p, i) => {
        if (i % 2) return;
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', p); c.setAttribute('cy', pending[i + 1]); c.setAttribute('r', 5); c.setAttribute('fill', '#2563eb');
        svg.append(c);
      });
      svg.addEventListener('pointerdown', ev => {
        const r = svg.getBoundingClientRect(), id = tool[0];
        let x = (ev.clientX - r.left) * 500 / r.width, y = (ev.clientY - r.top) * 340 / r.height;
        if (!['text', 'lead', 'erase', 'move'].includes(id)) {
          // snap to an existing end point first, then to the dot grid
          let best = null;
          for (const s of b.shapes) for (let i = 0; i < s.p.length; i += 2) {
            const dist = Math.hypot(s.p[i] - x, s.p[i + 1] - y);
            if (dist < 12 && (!best || dist < best[2])) best = [s.p[i], s.p[i + 1], dist];
          }
          if (best) [x, y] = best;
          else { x = Math.round(x / 10) * 10; y = Math.round(y / 10) * 10; }
        }
        pending.push(Math.round(x), Math.round(y));
        if (pending.length === tool[2] * 2) { const p = pending; pending = []; done(p); }
        setHelp(); draw();
      });
    };
    const act = row(box);
    button(act, '↶ අන්තිම එක මකන්න', () => { b.shapes.pop(); pending = []; draw(); render(); });
    button(act, 'සියල්ල මකන්න', () => { if (confirm('රූපය මකන්නද?')) { b.shapes = []; pending = []; draw(); render(); } });
    setHelp(); draw();
  }

  // ---------- naming parts on a picture ----------
  function pinEditor(box, b) {
    if (!/^data:image\//.test(b.src)) return;
    const label = field(box, 'කොටසේ නම / අකුර — ලියලා පින්තූරය click කරන්න', 'text', 'A', () => {});
    const host = document.createElement('div'); host.className = 'pinpad'; box.append(host);
    const draw = () => {
      host.innerHTML = picture(b);
      host.firstChild.addEventListener('pointerdown', ev => {
        const r = host.firstChild.getBoundingClientRect();
        if (!label.value) return;
        b.pins.push({ x: +((ev.clientX - r.left) / r.width * 100).toFixed(1), y: +((ev.clientY - r.top) / r.height * 100).toFixed(1), s: label.value });
        if (/^[A-Y]$/.test(label.value)) label.value = String.fromCharCode(label.value.charCodeAt(0) + 1);
        draw(); render();
      });
    };
    button(row(box), '↶ අන්තිම නම මකන්න', () => { b.pins.pop(); draw(); render(); });
    draw();
  }

  // ---------- page settings ----------
  function renderSettings() {
    const box = $('settings'), m = doc.meta;
    box.innerHTML = '';
    const f = (label, key, type = 'text', opts) => field(box, label, type, m[key], v => { m[key] = v; if (selected === 'head') renderEditor(); }, opts);
    f('ආයතනය / පන්තිය', 'institute');
    f('මාතෘකාව', 'title');
    f('ශ්‍රේණිය', 'grade');
    f('ගුරුවරයා', 'teacher');
    f('කාලය', 'time');
    f('නම ලියන තැන', 'name', 'checkbox');
    f('අකුරු වර්ගය (font)', 'font', 'select', fontList([]));
    f('අකුරු ප්‍රමාණය (pt)', 'size', 'number');
    const title = document.createElement('h3'); title.textContent = 'හැම පිටුවකම'; box.append(title);
    f('පිටු අංකය තියෙන තැන', 'numAt', 'select', PLACES);
    f('අංකය පෙන්වන විදිහ', 'numStyle', 'select', NUMBERS);
    f('නම (උදා: ගුරුවරයා / පන්තිය)', 'runText');
    f('නම තියෙන තැන', 'runAt', 'select', PLACES);
    f('ඒවායේ අකුරු ප්‍රමාණය (pt)', 'runSize', 'number');
    f('පළමු පිටුවේ පෙන්වන්න එපා', 'skipFirst', 'checkbox');
    const own = document.createElement('h3'); own.textContent = 'ඔබේම font එකක්'; box.append(own);
    field(box, 'File එක (.ttf / .otf)', 'file', null, file => readFile(file, src => {
      m.customFont = src; m.font = 'UserFont'; loadFont().then(() => { render(); renderSettings(); renderEditor(); });
    })).accept = '.ttf,.otf,.woff,.woff2';
    if (m.customFont) button(box, 'ඔබේ font එක ඉවත් කරන්න', () => { m.customFont = null; if (m.font === 'UserFont') m.font = FONTS[0]; render(); renderSettings(); renderEditor(); });
  }

  async function loadFont() {
    for (const f of [...document.fonts]) if (f.family.replace(/"/g, '') === 'UserFont') document.fonts.delete(f);
    if (!/^data:/.test(doc.meta.customFont || '')) return;
    try {
      const face = new FontFace('UserFont', `url(${doc.meta.customFont})`);
      await face.load();
      document.fonts.add(face);
    } catch (e) { doc.meta.customFont = null; if (doc.meta.font === 'UserFont') doc.meta.font = FONTS[0]; alert('මේ font file එක load කරන්න බැහැ.'); }
  }

  // ---------- math dialog ----------
  const SYMBOLS = [
    ['a⁄b', '\\frac{#@}{#?}'], ['xⁿ', '#@^{#?}'], ['xₙ', '#@_{#?}'], ['√', '\\sqrt{#0}'], ['ⁿ√', '\\sqrt[#?]{#0}'],
    ['×', '\\times'], ['÷', '\\div'], ['±', '\\pm'], ['≠', '\\ne'], ['≤', '\\le'], ['≥', '\\ge'], ['≈', '\\approx'],
    ['π', '\\pi'], ['θ', '\\theta'], ['°', '^{\\circ}'], ['∠', '\\angle'], ['△', '\\triangle'], ['⊥', '\\perp'], ['∥', '\\parallel'], ['≡', '\\equiv'],
    ['∈', '\\in'], ['∉', '\\notin'], ['∪', '\\cup'], ['∩', '\\cap'], ['⊂', '\\subset'], ['⊄', '\\not\\subset'], ['⊆', '\\subseteq'], ['{ }', '\\left\\{#0\\right\\}'], ['{x : }', '\\left\\{x:#?\\right\\}'], ['n(A)', 'n\\left(#?\\right)'], ['ε', '\\varepsilon'], ['∅', '\\emptyset'], ["A'", "#@'"],
    ['∴', '\\therefore'], ['∵', '\\because'], ['⇒', '\\Rightarrow'], ['→', '\\rightarrow'], ['∝', '\\propto'], ['∞', '\\infty'],
    ['log', '\\log_{#?}'], ['sin', '\\sin'], ['cos', '\\cos'], ['tan', '\\tan'],
    ['( )', '\\left(#0\\right)'], ['|x|', '\\left|#0\\right|'], ['AB→', '\\overrightarrow{#0}'], ['x̄', '\\bar{#0}'], ['Σ', '\\sum_{#?}^{#?}'],
    ['∫', '\\int_{#?}^{#?}'], ['lim', '\\lim_{x\\to #?}'],
    ['න්‍යාසය', '\\begin{pmatrix}#? & #? \\\\ #? & #?\\end{pmatrix}'], ['තීර', '\\begin{pmatrix}#? \\\\ #?\\end{pmatrix}'],
    ['සමගාමී', '\\begin{cases}#? \\\\ #?\\end{cases}']
  ];
  let mathDone = null, mathField = null;

  function openMath(latex, done) {
    if (!window.MathLive) { alert('ගණිත editor එක load වුණේ නැහැ. Internet connection එක බලලා page එක refresh කරන්න.'); return; }
    if (!mathField) {
      MathLive.MathfieldElement.fontsDirectory = 'https://cdn.jsdelivr.net/npm/mathlive@0.101.2/dist/fonts';
      MathLive.MathfieldElement.soundsDirectory = null;
      mathField = new MathLive.MathfieldElement();
      $('mathHost').append(mathField);
    }
    $('mathSymbols').innerHTML = '';
    SYMBOLS.forEach(([label, ins]) => button($('mathSymbols'), label, () => { mathField.insert(ins, { focus: true, selectionMode: 'placeholder' }); }));
    mathDone = done;
    $('mathDialog').showModal();
    mathField.value = latex;
    mathField.focus();
  }
  $('mathCancel').onclick = () => $('mathDialog').close();
  $('mathOk').onclick = () => {
    const v = mathField.value.trim().replace(/\n/g, ' ').replace(/\$/g, '');
    $('mathDialog').close();
    if (v && mathDone) mathDone(v);
  };

  // ---------- pictures dropped or pasted onto the paper ----------
  function receive(files) {
    if (document.querySelector('dialog[open]')) return;
    const pics = files.filter(x => x.type.startsWith('image/'));
    if (!pics.length) { alert('මෙතනට දාන්න පුළුවන් පින්තූර (JPG, PNG) විතරයි.'); return; }
    pics.forEach(file => readFile(file, src => {
      insertBlock({ id: newId(), type: 'image', ...TYPES.image.make(), src });
    }));
  }
  const hasFiles = ev => [...(ev.dataTransfer?.types || [])].includes('Files');
  document.addEventListener('dragover', ev => { if (hasFiles(ev)) ev.preventDefault(); });
  document.addEventListener('drop', ev => { if (hasFiles(ev) && !ev.target.matches('input[type=file]')) { ev.preventDefault(); receive([...ev.dataTransfer.files]); } });
  document.addEventListener('paste', ev => {
    // Word also offers a picture of copied text, so text wins
    const files = [...ev.clipboardData.files];
    if (files.length && !ev.clipboardData.getData('text/plain')) { ev.preventDefault(); receive(files); }
  });

  // ---------- Singlish typing: convert the finished word ----------
  document.addEventListener('input', ev => {
    const el = ev.target;
    if (!$('chkSinglish').checked || !(el.matches('textarea[data-rich]') || el.closest('#settings') && el.type === 'text')) return;
    if (!ev.data && ev.inputType !== 'insertLineBreak') return;
    const caret = el.selectionStart;
    // the text just typed, plus the unfinished word in front of it
    let from = Math.max(0, caret - (ev.data ? ev.data.length : 1));
    while (from > 0 && /[A-Za-z]/.test(el.value[from - 1])) from--;
    let inMath = (el.value.slice(0, from).match(/\$/g) || []).length % 2 === 1;
    const part = el.value.slice(from, caret);
    const out = part.replace(/\$|[A-Za-z]+(?=[\s.,?!:;)|])/g, w => {
      if (w === '$') { inMath = !inMath; return w; }
      return inMath ? w : toSinhala(w);
    });
    if (out === part) return;
    el.setRangeText(out, from, caret, 'end');
  }, true); // capture: runs before the field's own input handler reads the value

  // ---------- toolbar ----------
  function select(id) { selected = id; render(); renderEditor(); }
  const scrollToSelected = () => { const el = $('sheet').querySelector('.selected'); if (el) el.scrollIntoView({ block: 'nearest' }); };

  // new parts go after the selected one, or at the end
  function insertBlock(b) {
    const i = doc.blocks.findIndex(x => x.id === selected);
    doc.blocks.splice(i < 0 ? doc.blocks.length : i + 1, 0, b);
    select(b.id);
    scrollToSelected();
  }
  Object.keys(TYPES).forEach(type => button($('addButtons'), TYPES[type].name, () => insertBlock({ id: newId(), type, ...TYPES[type].make() })));

  // ---------- stock: parts kept for other papers ----------
  const STOCK = 'ganitha-stock-v1';
  let stock = [], saving = null;
  const cleanStock = list => (Array.isArray(list) ? list : []).map(x => ({ name: String(x && x.name || ''), block: cleanBlock(x && x.block) })).filter(x => x.block);
  const readStock = () => { try { stock = cleanStock(JSON.parse(localStorage.getItem(STOCK))); } catch (e) { stock = []; } };
  function writeStock(next) {
    try { localStorage.setItem(STOCK, JSON.stringify(next)); stock = next; return true; }
    catch (e) { alert('Stock එකේ ඉඩ මදි. පින්තූර තියෙන පරණ ඒවා මකලා බලන්න.'); return false; }
  }
  function openStock(b) {
    saving = b || null;
    readStock(); // another tab may have added to it
    $('stockSave').hidden = !saving;
    if (saving) { $('stockName').value = TYPES[saving.type].name; }
    showStock();
    $('stockDialog').showModal();
    if (saving) $('stockName').select();
  }
  function showStock() {
    const find = $('stockFind').value.trim().toLowerCase();
    const list = (host, items, own) => {
      host.innerHTML = '';
      items.forEach(item => {
        if (!item.name.toLowerCase().includes(find)) return;
        const card = document.createElement('div'); card.className = 'card'; host.append(card);
        const pic = button(card, '', () => { $('stockDialog').close(); insertBlock({ ...structuredClone(item.block), id: newId() }); }, 'pic');
        pic.title = 'පත්‍රයට දාන්න'; pic.innerHTML = `<div style="${styleOf(item.block)}">${blockHTML({ ...item.block, width: 100 }, 1)}</div>`;
        if (!own) { const n = document.createElement('span'); n.textContent = item.name; card.append(n); return; }
        const line = document.createElement('div'); line.className = 'line'; card.append(line);
        const name = document.createElement('input'); name.type = 'text'; name.value = item.name; name.setAttribute('aria-label', 'නම'); line.append(name);
        name.onchange = () => { item.name = name.value; writeStock(stock); };
        button(line, '✕', () => { if (confirm(`"${item.name}" stock එකෙන් මකන්නද?`) && writeStock(stock.filter(x => x !== item))) showStock(); }).title = 'මකන්න';
      });
      if (!host.children.length) hint(host, own && !find ? 'තාම කිසිත් නැහැ. පත්‍රයේ රූපයක් click කරලා "★ Stock එකට" ඔබන්න.' : 'ඒ නමින් එකක් නැහැ.');
    };
    list($('stockMine'), stock, true);
    list($('stockReady'), Sketch.READY.map(([name, shapes]) => ({ name, block: { type: 'geometry', shapes, width: 50 } })), false);
  }
  $('btnStock').onclick = () => openStock();
  $('stockClose').onclick = () => $('stockDialog').close();
  $('stockFind').oninput = showStock;
  $('stockSave').onsubmit = ev => {
    ev.preventDefault();
    const { id, ...copy } = structuredClone(saving);
    if (writeStock([{ name: $('stockName').value.trim() || TYPES[saving.type].name, block: copy }, ...stock])) { $('stockSave').hidden = true; $('stockFind').value = ''; showStock(); }
  };
  $('stockExport').onclick = () => download(JSON.stringify({ stock }), 'ganitha-stock.json');
  $('stockImport').onclick = () => $('stockFile').click();
  $('stockFile').onchange = async ev => {
    const file = ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    let add = [];
    try { add = cleanStock(JSON.parse(await file.text()).stock); } catch (e) { /* reported below */ }
    if (!add.length) { alert('මේක stock file එකක් නෙවෙයි.'); return; }
    const bare = x => { const { id, ...rest } = x.block; return x.name + JSON.stringify(rest); }, have = new Set(stock.map(bare));
    if (writeStock([...add.filter(x => !have.has(bare(x))), ...stock])) showStock();
  };

  $('sheet').addEventListener('click', ev => {
    if (ev.target.closest('.paper-head')) { select('head'); return; }
    const el = ev.target.closest('.block');
    select(el ? el.dataset.id : null);
  });

  function replaceDoc(d) {
    doc = d; selected = null;
    loadFont().then(() => { renderSettings(); render(); renderEditor(); });
  }
  $('btnNew').onclick = () => { if (!doc.blocks.length || confirm('අලුත් පත්‍රයක් පටන් ගන්නද? Save නොකළ දේවල් නැති වෙනවා.')) replaceDoc(blank()); };
  function download(text, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $('btnSave').onclick = () => download(JSON.stringify(doc), (doc.meta.title || 'paper').replace(/[\\/:*?"<>|]/g, '_') + '.json');
  $('btnOpen').onclick = () => $('fileOpen').click();
  $('fileOpen').onchange = async ev => {
    const file = ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text()), had = raw && raw.blocks && raw.blocks.length, d = clean(raw);
      replaceDoc(d);
      if (had > d.blocks.length) alert(`මේ app එකේ නැති කොටස් ${had - d.blocks.length}ක් (විද්‍යා රූප වගේ) අයින් වුණා.`);
    }
    catch (e) { alert('File එක open කරන්න බැහැ: ' + e.message); }
  };
  $('btnPrint').onclick = () => window.print();
  $('btnHelp').onclick = () => $('helpDialog').showModal();
  $('chkAnswers').onchange = render;

  // shrink the page on screen when the window is narrower than A4 (printing is not affected)
  new ResizeObserver(() => {
    $('sheet').style.setProperty('--fit', Math.max(.4, Math.min(1, ($('stage').clientWidth - 40) / 794)));
  }).observe($('stage'));

  replaceDoc(doc);
  document.fonts.ready.then(render);
})();
