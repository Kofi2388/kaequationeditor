// MathML (as produced by MathJax's tex2mml) -> Word OMML.
//
// style 'mathtype': looks like MathType's default "Times New Roman" equation style —
//   variables in italic Times New Roman, numbers, function names and Greek letters upright,
//   all at the chosen point size.
// style 'word': Word's own Cambria Math look.

const BIGOPS = '∑∏∐⋃⋂⨁⨂⨀⨄⨆∫∬∭∮∯∰⋀⋁';
const INTEGRALS = '∫∬∭∮∯∰';
const STOP = new Set(['=', '<', '>', '≤', '≥', '≈', '≠', '≡', '∼', '≃', '≅', '∝', '→', '⇒', '⇔', '+', '−', '-', '±', '∓', ',', ';', '⟹', '⟺', '≔', ':=']);
const ACC = { '^': '̂', 'ˆ': '̂', '¯': '̄', 'ˉ': '̄', '→': '⃗', '˙': '̇', '¨': '̈',
  '~': '̃', '˜': '̃', 'ˇ': '̌', '´': '́', '`': '̀', '˘': '̆', '.': '̇', '⃗': '⃗' };
const BARS = '―‾_̲‾';
const BRACES = '⏞⏟︷︸';
const GREEK = /^[Ͱ-Ͽἀ-῿]$/;
const NAMED = { red: 'FF0000', blue: '0000FF', green: '008000', black: '000000', white: 'FFFFFF', gray: '808080', grey: '808080',
  orange: 'FFA500', purple: '800080', magenta: 'FF00FF', cyan: '00FFFF', yellow: 'FFFF00', brown: 'A52A2A' };

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const kids = n => [...n.children];
const tag = n => n && n.localName;
const txt = n => (n.textContent || '').trim();
const cls = n => n && n.getAttribute && n.getAttribute('data-mjx-texclass');

function hex(c) {
  if (!c) return '';
  c = c.trim().toLowerCase();
  if (NAMED[c]) return NAMED[c];
  const m = c.match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/);
  if (!m) return '';
  return (m[1].length === 3 ? m[1].replace(/./g, x => x + x) : m[1]).toUpperCase();
}

export function mathmlToOmml(mml, { style = 'mathtype', size = 12 } = {}) {
  const doc = new DOMParser().parseFromString(mml, 'application/xml');
  const root = doc.documentElement;
  if (!root || tag(root) !== 'math') throw new Error('Not MathML');
  const MT = style === 'mathtype';
  const sz = Math.round(size * 2);

  function wrPr(o = {}) {
    let p = '';
    if (MT && !o.mathFont) p += '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>';
    else p += '<w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/>';
    if (o.b) p += '<w:b/>';
    if (o.i) p += '<w:i/>';
    if (o.color) p += `<w:color w:val="${o.color}"/>`;
    if (MT) p += `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>`;
    return `<w:rPr>${p}</w:rPr>`;
  }
  // Brackets, radicals, big operators and accents are drawn from the maths font so they stretch cleanly.
  const ctrl = ctx => `<m:ctrlPr>${wrPr({ color: ctx.color, mathFont: true })}</m:ctrlPr>`;

  // kind: 'var' (italic letter), 'up' (upright: numbers, names, Greek in MathType style),
  //       'op' (operator), 'text' (normal text)
  function run(t, kind, ctx) {
    if (!t) return '';
    const v = ctx.variant || '';
    const bold = /bold/.test(v);
    let m = '', w;
    const special = /double-struck|script|fraktur|sans-serif|monospace/.test(v);
    if (special) {
      const scr = v.includes('double-struck') ? 'double-struck' : v.includes('fraktur') ? 'fraktur'
        : v.includes('script') ? 'script' : v.includes('sans') ? 'sans-serif' : 'monospace';
      m = `<m:rPr><m:scr m:val="${scr}"/><m:sty m:val="${bold ? 'b' : 'p'}"/></m:rPr>`;
      w = wrPr({ color: ctx.color, mathFont: true });
    } else if (kind === 'text') {
      m = '<m:rPr><m:nor/></m:rPr>';
      w = wrPr({ color: ctx.color, b: bold, i: /italic/.test(v) });
    } else if (kind === 'var') {
      if (MT) {
        m = '<m:rPr><m:nor/></m:rPr>'; w = wrPr({ color: ctx.color, b: bold, i: true });
        // Italic f and j lean into their neighbours: add hair spaces, like MathType's italic correction.
        // Italic f and j lean into their neighbours: add hair spaces, like MathType's italic correction.
        t = t.replace(/^([fj])$/, '\u200A$1\u200A');
      }
      else { m = bold ? '<m:rPr><m:sty m:val="bi"/></m:rPr>' : ''; w = wrPr({ color: ctx.color }); }
    } else if (kind === 'up') {
      m = MT && bold ? '<m:rPr><m:nor/></m:rPr>' : `<m:rPr><m:sty m:val="${bold ? 'b' : 'p'}"/></m:rPr>`;
      if (MT && bold) { w = wrPr({ color: ctx.color, b: true }); return `<m:r>${m}${w}<m:t xml:space="preserve">${esc(t)}</m:t></m:r>`; }
      w = wrPr({ color: ctx.color });
    } else { // op
      m = bold ? '<m:rPr><m:sty m:val="b"/></m:rPr>' : '';
      w = wrPr({ color: ctx.color });
    }
    return `<m:r>${m}${w}<m:t xml:space="preserve">${esc(t)}</m:t></m:r>`;
  }

  function context(n, ctx) {
    const c = hex(n.getAttribute && n.getAttribute('mathcolor'));
    const v = n.getAttribute && n.getAttribute('mathvariant');
    return (c || v) ? { ...ctx, color: c || ctx.color, variant: v || ctx.variant } : ctx;
  }

  function token(n, ctx) {
    const t = n.textContent.replace(/⁡|⁢|⁣/g, '');
    const v = n.getAttribute('mathvariant');
    const c = context(n, ctx);
    switch (tag(n)) {
      case 'mi': {
        if (!t) return '';
        let italic;
        if (v) italic = /italic/.test(v);
        else if ([...t].length > 1) italic = false;
        else if (GREEK.test(t)) italic = !MT && t === t.toLowerCase();
        else italic = /\p{L}/u.test(t);
        if (v && v !== 'italic' && v !== 'bold-italic') return run(t, 'up', c);
        return run(t, italic ? 'var' : 'up', c);
      }
      case 'mn': return run(t, 'up', c);
      case 'mtext': return run(n.textContent, 'text', c);
      case 'ms': return run('"' + t + '"', 'text', c);
      case 'mo': return /\p{L}{2,}/u.test(t) ? run(t, 'up', c) : run(t, 'op', c);
      case 'mspace': {
        const w = parseFloat(n.getAttribute('width') || '0');
        if (w <= 0) return '';
        const ch = w >= 1.9 ? '  ' : w >= 0.9 ? ' ' : w >= 0.4 ? ' ' : w >= 0.25 ? '\u2005' : '\u2009';
        return run(ch, 'up', c);
      }
    }
    return '';
  }

  // The single <mo> inside n, if n is an <mo> or an <mrow> wrapping just one.
  function soleMo(n) {
    while (n && tag(n) === 'mrow' && n.children.length === 1) n = n.children[0];
    return tag(n) === 'mo' ? n : null;
  }
  function fenceChar(n, which) {
    const mo = soleMo(n);
    if (!mo) return null;
    const c = cls(mo) || cls(n);
    if (c === which || (mo.getAttribute('fence') === 'true' && n === mo)) return txt(mo);
    return null;
  }
  function bigOp(n) {
    const mo = soleMo(n);
    return mo && BIGOPS.includes(txt(mo)) ? txt(mo) : null;
  }
  function naryParts(n) {
    const t = tag(n);
    if (t === 'mo' || t === 'mrow') { const c = bigOp(n); return c ? { chr: c } : null; }
    if (!['msub', 'msup', 'msubsup', 'munder', 'mover', 'munderover'].includes(t)) return null;
    const k = kids(n), c = bigOp(k[0]);
    if (!c) return null;
    const p = { chr: c, under: t === 'munder' || t === 'munderover' };
    if (t === 'msub' || t === 'munder') p.sub = k[1];
    else if (t === 'msup' || t === 'mover') p.sup = k[1];
    else { p.sub = k[1]; p.sup = k[2]; }
    return p;
  }

  function isStop(n) {
    const mo = soleMo(n);
    return mo && STOP.has(txt(mo));
  }

  // Convert a list of siblings, gathering n-ary operands and function arguments the way Word does.
  function list(nodes, ctx) {
    let out = '';
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const np = naryParts(n);
      if (np) {
        const rest = [];
        let j = i + 1;
        while (j < nodes.length && !isStop(nodes[j])) rest.push(nodes[j++]);
        out += nary(np, rest, ctx);
        i = j - 1;
        continue;
      }
      const next = nodes[i + 1];
      if (next && tag(next) === 'mo' && next.textContent === '⁡' && nodes[i + 2]) {
        out += `<m:func><m:funcPr>${ctrl(ctx)}</m:funcPr><m:fName>${conv(n, ctx)}</m:fName><m:e>${conv(nodes[i + 2], ctx)}</m:e></m:func>`;
        i += 2;
        continue;
      }
      out += conv(n, ctx);
    }
    return out;
  }

  function nary({ chr, sub, sup, under }, rest, ctx) {
    const integral = INTEGRALS.includes(chr);
    const loc = integral ? 'subSup' : 'undOvr';
    return `<m:nary><m:naryPr><m:chr m:val="${chr}"/><m:limLoc m:val="${loc}"/>` +
      (sub ? '' : '<m:subHide m:val="1"/>') + (sup ? '' : '<m:supHide m:val="1"/>') + ctrl(ctx) +
      `</m:naryPr><m:sub>${sub ? conv(sub, ctx) : ''}</m:sub><m:sup>${sup ? conv(sup, ctx) : ''}</m:sup>` +
      `<m:e>${MT && rest.length ? run('\u2005', 'up', ctx) : ''}${list(rest, ctx)}</m:e></m:nary>`;
  }

  const e = (n, ctx) => `<m:e>${conv(n, ctx)}</m:e>`;

  // Mark the first run of s as an alignment point (Word lines rows of an equation array up there).
  function align(s) {
    const i = s.indexOf('<m:r>');
    if (i < 0) return s;
    const head = s.slice(i + 5);
    return s.slice(0, i) + '<m:r>' + (head.startsWith('<m:rPr>') ? head.replace('</m:rPr>', '<m:aln/></m:rPr>') : '<m:rPr><m:aln/></m:rPr>' + head);
  }

  function eqArr(rows, ctx) {
    const body = rows.map(r => {
      const cells = kids(r).filter(c => tag(c) === 'mtd').map(c => list(kids(c), context(c, ctx)));
      return '<m:e>' + cells.map((c, i) => i % 2 === 1 ? align(c) : c).join('') + '</m:e>';
    }).join('');
    return `<m:eqArr><m:eqArrPr>${ctrl(ctx)}</m:eqArrPr>${body}</m:eqArr>`;
  }

  function table(n, ctx) {
    const rows = kids(n).filter(r => tag(r) === 'mtr' || tag(r) === 'mlabeledtr');
    if (/^right left/.test(n.getAttribute('columnalign') || '')) return eqArr(rows, ctx);
    const cols = Math.max(1, ...rows.map(r => kids(r).filter(c => tag(c) === 'mtd').length));
    const al = (n.getAttribute('columnalign') || 'center').split(/\s+/);
    let mcs = '';
    for (let i = 0; i < cols; i++) {
      const a = al[Math.min(i, al.length - 1)];
      mcs += `<m:mc><m:mcPr><m:count m:val="1"/><m:mcJc m:val="${a === 'left' ? 'left' : a === 'right' ? 'right' : 'center'}"/></m:mcPr></m:mc>`;
    }
    const body = rows.map(r => {
      const cells = kids(r).filter(c => tag(c) === 'mtd');
      while (cells.length < cols) cells.push(null);
      return '<m:mr>' + cells.map(c => `<m:e>${c ? list(kids(c), context(c, ctx)) : ''}</m:e>`).join('') + '</m:mr>';
    }).join('');
    return `<m:m><m:mPr><m:baseJc m:val="center"/><m:plcHide m:val="1"/><m:mcs>${mcs}</m:mcs>${ctrl(ctx)}</m:mPr>${body}</m:m>`;
  }

  // MathType leaves a little room between a bracket and a matrix inside it.
  function pad(nodes, ctx) {
    const inner = list(nodes, ctx);
    if (!MT || !nodes.some(x => tag(x) === 'mtable')) return inner;
    return run('\u2009', 'up', ctx) + inner + run('\u2009', 'up', ctx);
  }

  function overUnder(n, ctx, over) {
    const [base, mark] = kids(n);
    const mo = soleMo(mark);
    const ch = mo ? txt(mo) : '';
    const stretchy = mo && mo.getAttribute('stretchy') === 'true';
    if (mo && BRACES.includes(ch)) {
      return `<m:groupChr><m:groupChrPr><m:chr m:val="${ch}"/><m:pos m:val="${over ? 'top' : 'bot'}"/><m:vertJc m:val="${over ? 'bot' : 'top'}"/>${ctrl(ctx)}</m:groupChrPr>${e(base, ctx)}</m:groupChr>`;
    }
    if (mo && (BARS.includes(ch) || (ch === '¯' && stretchy))) {
      return `<m:bar><m:barPr><m:pos m:val="${over ? 'top' : 'bot'}"/>${ctrl(ctx)}</m:barPr>${e(base, ctx)}</m:bar>`;
    }
    if (mo && over && ch === '→' && stretchy) {
      return `<m:groupChr><m:groupChrPr><m:chr m:val="→"/><m:pos m:val="top"/><m:vertJc m:val="bot"/>${ctrl(ctx)}</m:groupChrPr>${e(base, ctx)}</m:groupChr>`;
    }
    if (mo && over && ACC[ch] && (n.getAttribute('accent') === 'true' || mo.getAttribute('accent') === 'true' || mo.getAttribute('stretchy') === 'false')) {
      return `<m:acc><m:accPr><m:chr m:val="${ACC[ch]}"/>${ctrl(ctx)}</m:accPr>${e(base, ctx)}</m:acc>`;
    }
    const w = over ? 'limUpp' : 'limLow';
    return `<m:${w}><m:${w}Pr>${ctrl(ctx)}</m:${w}Pr>${e(base, ctx)}<m:lim>${conv(mark, ctx)}</m:lim></m:${w}>`;
  }

  function conv(n, ctx) {
    if (!n) return '';
    const t = tag(n);
    const c = context(n, ctx);
    const k = kids(n);
    switch (t) {
      case 'mi': case 'mn': case 'mo': case 'mtext': case 'ms': case 'mspace': return token(n, ctx);
      case 'mrow': case 'mstyle': case 'mpadded': case 'math': case 'mtd': case 'merror': {
        if (k.length >= 2) {
          const open = fenceChar(k[0], 'OPEN'), close = fenceChar(k[k.length - 1], 'CLOSE');
          if (open !== null && close !== null) {
            return `<m:d><m:dPr><m:begChr m:val="${esc(open)}"/><m:endChr m:val="${esc(close)}"/><m:grow m:val="1"/>${ctrl(c)}</m:dPr>` +
              `<m:e>${pad(k.slice(1, -1), c)}</m:e></m:d>`;
          }
        }
        return list(k, c);
      }
      case 'semantics': return conv(k[0], c);
      case 'mphantom': return `<m:phant><m:phantPr><m:show m:val="0"/>${ctrl(c)}</m:phantPr>${e(k[0], c)}</m:phant>`;
      case 'mfrac': {
        const lt = n.getAttribute('linethickness');
        const type = lt === '0' || lt === '0px' || lt === '0em' ? 'noBar' : n.getAttribute('bevelled') === 'true' ? 'skw' : 'bar';
        return `<m:f><m:fPr><m:type m:val="${type}"/>${ctrl(c)}</m:fPr><m:num>${conv(k[0], c)}</m:num><m:den>${conv(k[1], c)}</m:den></m:f>`;
      }
      case 'msqrt':
        return `<m:rad><m:radPr><m:degHide m:val="1"/>${ctrl(c)}</m:radPr><m:deg/><m:e>${list(k, c)}</m:e></m:rad>`;
      case 'mroot':
        return `<m:rad><m:radPr>${ctrl(c)}</m:radPr><m:deg>${conv(k[1], c)}</m:deg>${e(k[0], c)}</m:rad>`;
      case 'msup':
        return `<m:sSup><m:sSupPr>${ctrl(c)}</m:sSupPr>${e(k[0], c)}<m:sup>${conv(k[1], c)}</m:sup></m:sSup>`;
      case 'msub':
        return `<m:sSub><m:sSubPr>${ctrl(c)}</m:sSubPr>${e(k[0], c)}<m:sub>${conv(k[1], c)}</m:sub></m:sSub>`;
      case 'msubsup':
        return `<m:sSubSup><m:sSubSupPr>${ctrl(c)}</m:sSubSupPr>${e(k[0], c)}<m:sub>${conv(k[1], c)}</m:sub><m:sup>${conv(k[2], c)}</m:sup></m:sSubSup>`;
      case 'mmultiscripts': {
        const pre = k.findIndex(x => tag(x) === 'mprescripts');
        const base = k[0];
        const post = k.slice(1, pre < 0 ? undefined : pre), prs = pre < 0 ? [] : k.slice(pre + 1);
        const none = x => !x || tag(x) === 'none';
        let inner = conv(base, c);
        if (post.length >= 2 && !(none(post[0]) && none(post[1]))) {
          inner = `<m:sSubSup><m:sSubSupPr>${ctrl(c)}</m:sSubSupPr><m:e>${inner}</m:e><m:sub>${none(post[0]) ? '' : conv(post[0], c)}</m:sub><m:sup>${none(post[1]) ? '' : conv(post[1], c)}</m:sup></m:sSubSup>`;
        }
        if (prs.length >= 2) {
          return `<m:sPre><m:sPrePr>${ctrl(c)}</m:sPrePr><m:sub>${none(prs[0]) ? '' : conv(prs[0], c)}</m:sub><m:sup>${none(prs[1]) ? '' : conv(prs[1], c)}</m:sup><m:e>${inner}</m:e></m:sPre>`;
        }
        return inner;
      }
      case 'mover': return overUnder(n, c, true);
      case 'munder': return overUnder(n, c, false);
      case 'munderover': {
        const [b, u, o] = k;
        const low = `<m:limLow><m:limLowPr>${ctrl(c)}</m:limLowPr>${e(b, c)}<m:lim>${conv(u, c)}</m:lim></m:limLow>`;
        return `<m:limUpp><m:limUppPr>${ctrl(c)}</m:limUppPr><m:e>${low}</m:e><m:lim>${conv(o, c)}</m:lim></m:limUpp>`;
      }
      case 'mtable': return table(n, c);
      case 'menclose': {
        const no = n.getAttribute('notation') || 'box';
        if (/box|roundedbox|circle/.test(no)) return `<m:borderBox><m:borderBoxPr>${ctrl(c)}</m:borderBoxPr><m:e>${list(k, c)}</m:e></m:borderBox>`;
        if (/updiagonalstrike|downdiagonalstrike|horizontalstrike/.test(no)) {
          return `<m:borderBox><m:borderBoxPr><m:hideTop m:val="1"/><m:hideBot m:val="1"/><m:hideLeft m:val="1"/><m:hideRight m:val="1"/><m:strikeBLTR m:val="1"/>${ctrl(c)}</m:borderBoxPr><m:e>${list(k, c)}</m:e></m:borderBox>`;
        }
        return list(k, c);
      }
      case 'annotation': case 'annotation-xml': case 'none': case 'mprescripts': return '';
      default: return list(k, c);
    }
  }

  return '<m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    conv(root, {}) + '</m:oMath>';
}
