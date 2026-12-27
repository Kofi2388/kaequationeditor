// Builds a self-contained copy of the add-in for any static HTTPS web host.
//
//   node build.js                         -> docs/ (the files to upload)
//   node build.js https://example.com/eq  -> docs/ plus manifest-hosted.xml pointing Word at that address
//
// Upload the contents of docs/ so that taskpane.html is at <address>/taskpane.html.
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'docs');   // GitHub Pages serves this folder
const url = (process.argv[2] || '').replace(/\/+$/, '');

function copy(from, to, skip = () => false) {
  const src = path.join(ROOT, from), dst = path.join(OUT, to);
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const f of fs.readdirSync(src)) if (!skip(f)) copy(path.join(from, f), path.join(to, f), skip);
  } else {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
copy('src', '.');
copy('assets', 'assets');
copy('node_modules/mathlive/dist/mathlive.min.js', 'lib/mathlive/mathlive.min.js');
copy('node_modules/mathlive/dist/fonts', 'lib/mathlive/fonts');
copy('node_modules/mathjax/es5/tex-svg.js', 'lib/mathjax/tex-svg.js');
for (const d of ['input', 'output', 'ui', 'a11y', 'adaptors']) {
  copy(`node_modules/mathjax/es5/${d}`, `lib/mathjax/${d}`);
}
fs.writeFileSync(path.join(OUT, 'index.html'),
  '<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=taskpane.html"><title>KAequationeditor</title>');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');   // GitHub Pages: serve files as they are

let size = 0;
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const s = fs.statSync(p); s.isDirectory() ? walk(p) : size += s.size; } })(OUT);
console.log(`docs/ built (${(size / 1048576).toFixed(1)} MB)`);

if (url) {
  if (!/^https:\/\//.test(url)) { console.error('The address must start with https://'); process.exit(1); }
  const origin = new URL(url).origin;
  const m = fs.readFileSync(path.join(ROOT, 'manifest.xml'), 'utf8')
    .replace(/<AppDomain>https:\/\/localhost:3000<\/AppDomain>/, `<AppDomain>${origin}</AppDomain>`)
    .replace(/https:\/\/localhost:3000/g, url);
  fs.writeFileSync(path.join(ROOT, 'manifest-hosted.xml'), m);
  fs.copyFileSync(path.join(ROOT, 'manifest-hosted.xml'), path.join(OUT, 'manifest.xml'));
  console.log(`manifest-hosted.xml now points Word at ${url}`);
}
