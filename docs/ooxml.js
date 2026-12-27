// Wraps an equation's OMML (from omml.js) in the Word OOXML package that insertOoxml takes.
// style / size only affect the equation number's font here; the equation itself is styled in omml.js.
// mode:  'display'  — centred on its own line.
//        'inline'   — inside the current line of text.
//        'numbered' — centred, with an auto-numbered (1), (2)… at the right margin, like
//                     MathType's "Right-numbered display equation". Numbers are SEQ fields
//                     named MTEqn, the same field name MathType uses.

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M = 'http://schemas.openxmlformats.org/officeDocument/2006/math';

function textRun(t, rpr = '') {
  return `<w:r>${rpr}<w:t xml:space="preserve">${t}</w:t></w:r>`;
}

function numberRuns(rpr) {
  return textRun('(', rpr) +
    `<w:r>${rpr}<w:fldChar w:fldCharType="begin"/></w:r>` +
    `<w:r>${rpr}<w:instrText xml:space="preserve"> SEQ MTEqn \\* ARABIC </w:instrText></w:r>` +
    `<w:r>${rpr}<w:fldChar w:fldCharType="separate"/></w:r>` +
    textRun('1', rpr) +
    `<w:r>${rpr}<w:fldChar w:fldCharType="end"/></w:r>` +
    textRun(')', rpr);
}

function cell(widthPct, content, jc) {
  return `<w:tc><w:tcPr><w:tcW w:w="${widthPct * 50}" w:type="pct"/><w:vAlign w:val="center"/></w:tcPr>` +
    `<w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="${jc}"/></w:pPr>${content}</w:p></w:tc>`;
}

export function bodyXml(omml, { mode = 'display', style = 'mathtype', size = 12 } = {}) {
  const om = omml;
  const sz = Math.round(size * 2);
  const rpr = style === 'mathtype'
    ? `<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="${sz}"/></w:rPr>`
    : '';
  if (mode === 'inline') return `<w:p>${om}</w:p>`;
  const para = `<m:oMathPara><m:oMathParaPr><m:jc m:val="center"/></m:oMathParaPr>${om}</m:oMathPara>`;
  if (mode === 'display') return `<w:p><w:pPr><w:spacing w:before="120" w:after="120"/></w:pPr>${para}</w:p>`;
  // numbered: a borderless full-width table — equation centred, number at the right margin.
  const none = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="nil"/>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${none}</w:tblBorders>` +
    `<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar>` +
    `<w:tblLook w:val="0000"/></w:tblPr><w:tblGrid><w:gridCol/><w:gridCol/><w:gridCol/></w:tblGrid><w:tr>` +
    cell(12, '', 'left') + cell(76, para, 'center') + cell(12, numberRuns(rpr), 'right') +
    `</w:tr></w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>`;
}

export function packageXml(body) {
  return '<pkg:package xmlns:pkg="http://schemas.microsoft.com/office/2006/xmlPackage">' +
    '<pkg:part pkg:name="/_rels/.rels" pkg:contentType="application/vnd.openxmlformats-package.relationships+xml"><pkg:xmlData>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships></pkg:xmlData></pkg:part>' +
    '<pkg:part pkg:name="/word/document.xml" pkg:contentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"><pkg:xmlData>' +
    `<w:document xmlns:w="${W}" xmlns:m="${M}"><w:body>${body}</w:body></w:document>` +
    '</pkg:xmlData></pkg:part></pkg:package>';
}

export function buildOoxml(omml, opts) {
  return packageXml(bodyXml(omml, opts));
}
