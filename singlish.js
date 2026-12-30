// Phonetic Singlish -> Sinhala Unicode
(function () {
  const C = {
    zdh: 'ඳ', zg: 'ඟ', zd: 'ඬ', GN: 'ඤ',
    kh: 'ඛ', gh: 'ඝ', ch: 'ච', Ch: 'ඡ', th: 'ත', Th: 'ථ', dh: 'ද', Dh: 'ධ',
    ph: 'ඵ', bh: 'භ', sh: 'ශ', Sh: 'ෂ',
    k: 'ක', g: 'ග', j: 'ජ', t: 'ට', T: 'ඨ', d: 'ඩ', D: 'ඪ', N: 'ණ', n: 'න',
    p: 'ප', b: 'බ', B: 'ඹ', m: 'ම', y: 'ය', r: 'ර', l: 'ල', L: 'ළ', w: 'ව', v: 'ව',
    s: 'ස', h: 'හ', f: 'ෆ'
  };
  // [standalone, sign after consonant]
  const V = {
    Aa: ['ඈ', 'ෑ'], aa: ['ආ', 'ා'], ai: ['ඓ', 'ෛ'], au: ['ඖ', 'ෞ'],
    ii: ['ඊ', 'ී'], uu: ['ඌ', 'ූ'], ee: ['ඒ', 'ේ'], oo: ['ඕ', 'ෝ'],
    a: ['අ', ''], A: ['ඇ', 'ැ'], i: ['ඉ', 'ි'], u: ['උ', 'ු'],
    e: ['එ', 'ෙ'], o: ['ඔ', 'ො'], R: ['ඍ', 'ෘ']
  };
  const match = (map, s, i) => {
    for (let n = 3; n > 0; n--) {
      const k = s.substr(i, n);
      if (k.length === n && Object.prototype.hasOwnProperty.call(map, k)) return k;
    }
    return null;
  };
  window.toSinhala = function (word) {
    let out = '', i = 0;
    while (i < word.length) {
      const c = match(C, word, i);
      if (c) {
        out += C[c];
        i += c.length;
        // rakaranshaya / yansaya
        while (c !== 'r' && (word[i] === 'r' || (word[i] === 'y' && match(V, word, i + 1)))) {
          out += '්\u200d' + C[word[i]];
          i++;
          break;
        }
        const v = match(V, word, i);
        if (v) { out += V[v][1]; i += v.length; }
        else out += '්';
        continue;
      }
      const v = match(V, word, i);
      if (v) { out += V[v][0]; i += v.length; continue; }
      out += word[i] === 'x' ? 'ං' : word[i] === 'H' ? 'ඃ' : word[i];
      i++;
    }
    return out;
  };
})();
