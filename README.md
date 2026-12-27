# KAequationeditor — Word add-in

A MathType-style equation editor that runs inside Microsoft Word as a task pane.
Equations go into the document as real, native Word equations (OMML), so they stay editable
with Word's own tools as well as with KAequationeditor.

## What it does

- **Insert › Equation** button on Word's ribbon opens the editor beside your document.
- Template palettes (fractions, roots, scripts, sums, integrals, limits, brackets, matrices, cases,
  accents, functions) and symbol palettes (Greek, relations, operators, arrows, sets and logic, misc).
- **Insert into Word** (or `Ctrl+Enter`) puts the equation at the cursor, in one of three layouts,
  like MathType's insert commands:
  - **Display**: centred on its own line.
  - **Right-numbered display**: centred, with (1), (2), (3)… at the right margin. Numbers are
    `SEQ MTEqn` fields, the same field MathType uses. **Update equation numbers** renumbers them
    (in older Word, press `Ctrl+A` then `F9`).
  - **Inline**: inside a line of text.
- **MathType style** (the default) sets equations the way MathType's default style does: variables
  in italic Times New Roman, numbers, function names (sin, log, lim) and Greek letters upright, at
  the size you pick (12 pt by default), with integral limits at the side. **Word style** uses Word's
  own Cambria Math look instead.
- **Edit selected**: click inside an equation you inserted with KAequationeditor, press the button,
  change it, then press **Update in Word**. The LaTeX for each equation is stored inside the .docx,
  so this keeps working after you save, close and reopen the document.
- **Insert as picture** for places that need an image instead.
- Recent equations and examples to start from.

## Install it in Word

KAequationeditor is hosted at **https://kofi2388.github.io/kaequationeditor**, so nothing has to
run on your computer while you use it.

**Word on Windows:** double-click **Install KAequationeditor in Word.cmd** (in the folder above this
one), then restart Word. It needs [Node.js](https://nodejs.org) for this one-time setup. To remove it,
double-click **Uninstall KAequationeditor from Word.cmd**. Or, from this folder:

```powershell
npx office-addin-dev-settings register manifest-hosted.xml
```

**Word on the web or Mac:** go to **Insert › Add-ins › More Add-ins › My Add-ins › Upload My Add-in**
and choose `manifest-hosted.xml` (also at https://kofi2388.github.io/kaequationeditor/manifest.xml).

**For other people in an organisation:** an admin can deploy `manifest-hosted.xml` from the Microsoft 365
admin center (Settings › Integrated apps › Upload custom apps).

Find it in Word at **Insert › KAequationeditor › Equation**.

## Update the hosted version

Change the files in `src/`, then:

```powershell
npm run build -- https://kofi2388.github.io/kaequationeditor
```

and commit and push. `docs/` is the folder GitHub Pages serves; the site updates a minute or two later.
Word may keep an old copy cached: restart Word to pick up changes.

## Work on it locally

Requires Node.js 18 or later. `npm install`, then `npm start` runs it from https://localhost:3000 (the
first time it asks you to trust a development certificate) and opens Word with `manifest.xml`.
`npm stop` stops it. `npm run preview` opens the editor in an ordinary browser at http://localhost:3001,
and `npm run validate` checks the manifest.

## Files

- `manifest-hosted.xml`: tells Word about the hosted add-in (name, ribbon button, address).
- `manifest.xml`: the same, pointing at https://localhost:3000 for local work.
- `docs/`: the built site that GitHub Pages serves. `build.js` makes it.
- `src/taskpane.html`, `src/taskpane.css`, `src/taskpane.js`: the editor.
- `src/palettes.js`: the template and symbol buttons. Add your own here.
- `server.js`: the local HTTPS server.
- `src/omml.js`: turns the equation into a Word equation (OMML) in MathType or Word style.
- `src/ooxml.js`: wraps it for Word as display, inline or right-numbered.

Built on MathLive (editing) and MathJax (LaTeX → MathML, previews).

## How close is it to MathType?

The equations are native Word equations styled to look like MathType's default output. They are not
MathType OLE objects, so MathType itself can't open them for editing (Word and KAequationeditor can).
Stretchy brackets, radicals and big operators are drawn from Word's maths font, so they match Word
rather than MathType's Symbol font exactly.
