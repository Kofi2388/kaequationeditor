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

## Requirements

- Word 2016 or later on Windows or Mac, Microsoft 365, or Word on the web.
- [Node.js](https://nodejs.org) 18 or later.

## Run it in Word (Windows desktop)

Open a terminal in this folder and run:

```powershell
npm install
```

```powershell
npm start
```

The first time, `npm start` asks you to trust a development certificate for `https://localhost:3000`;
accept it. It then starts the local server, opens Word and loads the add-in. Find it at
**Insert › KAequationeditor › Equation**.

When you're done:

```powershell
npm stop
```

The add-in loads its page from your own computer, so the server has to be running while you use it.
Run `npm start` again next time.

## Word on the web

Run `npm run dev-server` and leave it running. In Word on the web, go to **Insert › Add-ins › More Add-ins ›
My Add-ins › Upload My Add-in** and choose `manifest.xml`.

## Other commands

| Command | What it does |
| --- | --- |
| `npm run validate` | Checks `manifest.xml` |
| `npm run preview` | Opens the editor in an ordinary browser at http://localhost:3001 (inserting needs Word) |
| `npm run icons` | Redraws the ribbon icons in `assets/` |

## Using it without the local server

To install it for other people, or without running `npm start`, host the `src/`, `assets/` and
library files on any HTTPS web host, then replace every `https://localhost:3000` in `manifest.xml`
with that address. Share the manifest through Microsoft 365 admin center (Integrated apps) or a
shared network folder catalog.

## Files

- `manifest.xml`: tells Word about the add-in (name, ribbon button, page address).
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
