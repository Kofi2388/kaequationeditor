import { mathmlToOmml } from './omml.js';
import { buildOoxml } from './ooxml.js';
import { PALETTES, EXAMPLES, COLORS } from './palettes.js';

const $ = id => document.getElementById(id);
const mf = $('mf');
let inWord = false;      // true once Office says we are inside Word
let editing = null;      // content-control id of the equation being edited, if any

/* ---------------- messages ---------------- */
function msg(t, err) {
  const m = $('msg'); m.textContent = t; m.className = 'msg' + (err ? ' err' : '');
  clearTimeout(msg.t); msg.t = setTimeout(() => { m.textContent = ''; }, 4000);
}

/* ---------------- LaTeX -> MathML -> OMML ---------------- */
const PH = /\\placeholder(\[[^\]]*\])?\{\}/g;
const latexOut = () => mf.getValue('latex-expanded').replace(PH, '\\square ');

// Insert options, remembered between sessions.
const OPT_KEY = 'eqed.options';
function opts() {
  return { mode: $('mode').value, style: $('style').value, size: +$('size').value };
}
function loadOpts() {
  try {
    const o = JSON.parse(localStorage.getItem(OPT_KEY) || '{}');
    for (const k of ['mode', 'style', 'size']) if (o[k] != null) $(k).value = String(o[k]);
  } catch (e) {}
}
['mode', 'style', 'size'].forEach(k => $(k).addEventListener('change', () => {
  try { localStorage.setItem(OPT_KEY, JSON.stringify(opts())); } catch (e) {}
}));

function toOoxml(latex, o) {
  const mml = MathJax.tex2mml(latex, { display: o.mode !== 'inline' });
  return buildOoxml(mathmlToOmml(mml, o), o);
}

/* ---------------- picture export ---------------- */
function svgOf(latex) {
  try {
    const s = MathJax.tex2svg(latex, { display: true }).querySelector('svg');
    return s && !s.querySelector('[data-mjx-error]') ? s : null;
  } catch (e) { return null; }
}
function pngBase64(latex, scale = 3) {
  return new Promise((res, rej) => {
    const s = svgOf(latex); if (!s) return rej(new Error('Could not draw this equation.'));
    const ex = 8 * scale, w = parseFloat(s.getAttribute('width')) * ex, h = parseFloat(s.getAttribute('height')) * ex;
    s.setAttribute('width', w); s.setAttribute('height', h);
    s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.style.cssText = 'color:#000';
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h);
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      res(c.toDataURL('image/png').split(',')[1]);
    };
    img.onerror = () => rej(new Error('Could not draw this equation.'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
  });
}

/* ---------------- equation store (lives inside the .docx) ---------------- */
// Each inserted equation is wrapped in a hidden content control tagged "eqed:<id>".
// Its LaTeX is kept in the document's add-in settings so "Edit selected" can reopen it.
const getMap = () => (inWord && Office.context.document.settings.get('eqed')) || {};
function putLatex(id, latex) {
  const s = Office.context.document.settings, m = Object.assign({}, s.get('eqed') || {});
  m[id] = latex; s.set('eqed', m); s.saveAsync(() => {});
}

/* ---------------- Word actions ---------------- */
function needWord() {
  if (inWord) return false;
  msg('Open this inside Word to insert equations. You can still build and copy them here.', true);
  return true;
}

async function insertEquation() {
  if (needWord()) return;
  const latex = latexOut();
  if (!latex.trim()) return msg('The equation is empty.', true);
  const o = opts();
  let ooxml;
  try { ooxml = toOoxml(latex, o); }
  catch (e) { return msg('Could not convert this equation: ' + e.message, true); }
  const id = editing || Date.now().toString(36);
  try {
    await Word.run(async ctx => {
      let target;
      if (editing) {
        const ccs = ctx.document.contentControls.getByTag('eqed:' + editing); ccs.load('items'); await ctx.sync();
        target = ccs.items[0];
      }
      if (target) {
        target.insertOoxml(ooxml, 'Replace');
      } else {
        const r = ctx.document.getSelection().insertOoxml(ooxml, 'Replace');
        const cc = r.insertContentControl();
        cc.tag = 'eqed:' + id; cc.title = 'Equation'; cc.appearance = 'Hidden';
      }
      await ctx.sync();
    });
    if (o.mode === 'numbered') await renumber(true);
    putLatex(id, mf.getValue('latex'));
    addRecent(mf.getValue('latex'));
    msg(editing ? 'Equation updated in Word.' : 'Equation inserted.');
    setEditing(null);
  } catch (e) {
    msg('Word refused the insert: ' + (e.message || e), true);
  }
}

async function insertPicture() {
  if (needWord()) return;
  const latex = latexOut(); if (!latex.trim()) return msg('The equation is empty.', true);
  try {
    const b64 = await pngBase64(latex);
    await Word.run(async ctx => {
      const pic = ctx.document.getSelection().insertInlinePictureFromBase64(b64, 'Replace');
      pic.altTextDescription = latex;
      await ctx.sync();
    });
    msg('Picture inserted.');
  } catch (e) { msg(e.message || String(e), true); }
}

async function editSelected() {
  if (needWord()) return;
  try {
    await Word.run(async ctx => {
      const cc = ctx.document.getSelection().parentContentControlOrNullObject;
      cc.load('tag'); await ctx.sync();
      const id = !cc.isNullObject && /^eqed:/.test(cc.tag) ? cc.tag.slice(5) : null;
      const latex = id && getMap()[id];
      if (!latex) { msg('Click inside an equation that was inserted with this add-in, then press Edit selected.', true); return; }
      mf.setValue(latex); sync(); setEditing(id); mf.focus();
      msg('Editing. Press Update in Word when done.');
    });
  } catch (e) { msg('Could not read the selection: ' + (e.message || e), true); }
}

// Equation numbers are SEQ MTEqn fields; refresh them all so they run 1, 2, 3… in order.
async function renumber(quiet) {
  if (needWord()) return;
  try {
    await Word.run(async ctx => {
      if (!Office.context.requirements.isSetSupported('WordApi', '1.5')) throw new Error('old');
      const fields = ctx.document.body.fields; fields.load('items/code'); await ctx.sync();
      fields.items.filter(f => /SEQ\s+MTEqn/i.test(f.code)).forEach(f => f.updateResult());
      await ctx.sync();
    });
    if (!quiet) msg('Equation numbers updated.');
  } catch (e) {
    if (!quiet) msg("This version of Word can't update fields from an add-in: press Ctrl+A, then F9.", true);
  }
}

function setEditing(id) {
  editing = id;
  $('insert').textContent = id ? 'Update in Word' : 'Insert into Word';
}

/* ---------------- palettes ---------------- */
let tab = 0;
const face = l => l.replace(/#[@?]/g, '\\placeholder{}');
function drawTabs() {
  $('ptabs').innerHTML = PALETTES.map((g, i) =>
    `<button role="tab" aria-selected="${i === tab}" data-i="${i}">${g[0]}</button>`).join('');
}
function drawGrid() {
  const g = $('pgrid'); g.innerHTML = '';
  PALETTES[tab][1].forEach(l => {
    const b = document.createElement('button'); b.dataset.l = l; b.title = l.replace(/#[@?]/g, '□');
    const s = svgOf(face(l)); if (s) b.appendChild(s); else b.textContent = l.replace(/\\/g, '');
    g.appendChild(b);
  });
}
$('ptabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; tab = +b.dataset.i; drawTabs(); drawGrid();
});
$('pgrid').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
$('pgrid').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  mf.insert(b.dataset.l, { selectionMode: /#\?/.test(b.dataset.l) ? 'placeholder' : 'after', focus: true });
  mf.focus(); sync();
});

/* ---------------- editor toolbar ---------------- */
$('undo').onclick = () => { mf.executeCommand('undo'); mf.focus(); sync(); };
$('redo').onclick = () => { mf.executeCommand('redo'); mf.focus(); sync(); };
$('clear').onclick = () => { mf.setValue(''); setEditing(null); mf.focus(); sync(); };
$('swatches').innerHTML = COLORS.map(([n, c], i) =>
  `<button class="sw" title="${n}" aria-label="${n}" aria-pressed="${i === 0}" data-c="${c}" style="background:${c}"></button>`).join('');
$('swatches').addEventListener('mousedown', e => e.preventDefault());
$('swatches').addEventListener('click', e => {
  const b = e.target.closest('.sw'); if (!b) return;
  document.querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', x === b));
  if (mf.selectionIsCollapsed) mf.executeCommand(['selectAll']);
  mf.applyStyle(b.dataset.c === '#10131a' ? { color: 'none' } : { color: b.dataset.c }); mf.focus(); sync();
});

function sync() { if (document.activeElement !== $('latex')) $('latex').value = mf.getValue('latex'); }
mf.addEventListener('input', sync);
mf.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); insertEquation(); } });
$('latex').addEventListener('input', e => mf.setValue(e.target.value, { silenceNotifications: true }));
$('cpLatex').onclick = async () => {
  try { await navigator.clipboard.writeText(latexOut()); msg('LaTeX copied.'); }
  catch (e) { $('latex').select(); msg('Press Ctrl+C to copy the selected text.'); }
};
$('insert').onclick = insertEquation;
$('pic').onclick = insertPicture;
$('edit').onclick = editSelected;
$('renum').onclick = () => renumber(false);

/* ---------------- recent + examples ---------------- */
const RKEY = 'eqed.recent';
const getRecent = () => { try { return JSON.parse(localStorage.getItem(RKEY) || '[]'); } catch (e) { return []; } };
function addRecent(l) {
  const r = [l, ...getRecent().filter(x => x !== l)].slice(0, 12);
  try { localStorage.setItem(RKEY, JSON.stringify(r)); } catch (e) {}
  drawLib();
}
function card(l) {
  const d = document.createElement('div'); d.className = 'card'; d.tabIndex = 0; d.setAttribute('role', 'button'); d.dataset.l = l;
  const s = svgOf(l.replace(PH, '\\square ')); if (s) d.appendChild(s); else d.textContent = l;
  return d;
}
function drawLib() {
  const r = getRecent(), rc = $('recent'); rc.innerHTML = '';
  if (!r.length) rc.innerHTML = '<p class="note">Equations you insert appear here.</p>';
  r.forEach(l => rc.appendChild(card(l)));
  const ex = $('examples'); ex.innerHTML = ''; EXAMPLES.forEach(l => ex.appendChild(card(l)));
}
['recent', 'examples'].forEach(id => {
  const open = e => { const c = e.target.closest('.card'); if (!c) return; mf.setValue(c.dataset.l); setEditing(null); sync(); mf.focus(); };
  $(id).addEventListener('click', open);
  $(id).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(e); } });
});

/* ---------------- start ---------------- */
loadOpts();
try { MathfieldElement.soundsDirectory = null; } catch (e) {}
mf.smartFence = true;
mf.setValue('x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}');
sync(); drawTabs();
MathJax.startup.promise.then(() => { drawGrid(); drawLib(); });

const hostNote = $('host');
if (window.Office) {
  Office.onReady(info => {
    inWord = info.host === Office.HostType.Word;
    hostNote.textContent = inWord
      ? 'Build an equation, then press Insert. Click inside an inserted equation and press Edit selected to change it.'
      : 'Running outside Word: you can build equations, but inserting needs Word.';
    if (inWord && !Office.context.requirements.isSetSupported('WordApi', '1.3')) {
      $('edit').disabled = true;
      hostNote.textContent += ' (Edit selected needs Word 2016 or later.)';
    }
  });
} else {
  hostNote.textContent = 'Running outside Word: you can build equations, but inserting needs Word.';
}
