// Template and symbol palettes. #@ = current selection, #? = empty box.
export const PALETTES=[
 ['Fractions & roots',['\\frac{#@}{#?}','\\dfrac{#@}{#?}','{#@}/{#?}','\\sqrt{#@}','\\sqrt[#?]{#@}','\\binom{#?}{#?}','#@\\%']],
 ['Scripts',['#@^{#?}','#@_{#?}','#@_{#?}^{#?}','{}^{#?}_{#?}#@','\\overset{#?}{#@}','\\underset{#?}{#@}','#@\'','e^{#?}']],
 ['Big operators',['\\sum_{#?}^{#?}','\\prod_{#?}^{#?}','\\int_{#?}^{#?}','\\int','\\iint','\\iiint','\\oint_{#?}','\\lim_{#?\\to #?}','\\bigcup_{#?}^{#?}','\\bigcap_{#?}^{#?}','\\coprod_{#?}^{#?}']],
 ['Brackets',['\\left(#@\\right)','\\left[#@\\right]','\\left\\{#@\\right\\}','\\left|#@\\right|','\\left\\lVert #@\\right\\rVert','\\left\\langle #@\\right\\rangle','\\left\\lfloor #@\\right\\rfloor','\\left\\lceil #@\\right\\rceil','\\left[#?,#?\\right)','\\left.#@\\right|_{#?}']],
 ['Matrices',['\\begin{pmatrix}#?&#?\\\\#?&#?\\end{pmatrix}','\\begin{bmatrix}#?&#?\\\\#?&#?\\end{bmatrix}','\\begin{vmatrix}#?&#?\\\\#?&#?\\end{vmatrix}','\\begin{pmatrix}#?&#?&#?\\\\#?&#?&#?\\\\#?&#?&#?\\end{pmatrix}','\\begin{pmatrix}#?\\\\#?\\\\#?\\end{pmatrix}','\\begin{cases}#?&#?\\\\#?&#?\\end{cases}','\\begin{aligned}#?&=#?\\\\#?&=#?\\end{aligned}']],
 ['Accents',['\\hat{#@}','\\bar{#@}','\\vec{#@}','\\dot{#@}','\\ddot{#@}','\\tilde{#@}','\\overline{#@}','\\underline{#@}','\\overrightarrow{#@}','\\overbrace{#@}^{#?}','\\underbrace{#@}_{#?}','\\boxed{#@}']],
 ['Functions',['\\sin','\\cos','\\tan','\\sec','\\csc','\\cot','\\arcsin','\\sinh','\\ln','\\log','\\log_{#?}','\\exp','\\max','\\min','\\det','\\frac{d}{dx}','\\frac{d#?}{d#?}','\\frac{\\partial #?}{\\partial #?}']],
 ['Greek',['\\alpha','\\beta','\\gamma','\\delta','\\epsilon','\\varepsilon','\\zeta','\\eta','\\theta','\\vartheta','\\iota','\\kappa','\\lambda','\\mu','\\nu','\\xi','\\pi','\\rho','\\sigma','\\tau','\\upsilon','\\phi','\\varphi','\\chi','\\psi','\\omega','\\Gamma','\\Delta','\\Theta','\\Lambda','\\Xi','\\Pi','\\Sigma','\\Upsilon','\\Phi','\\Psi','\\Omega']],
 ['Relations',['=','\\ne','<','>','\\le','\\ge','\\approx','\\equiv','\\sim','\\simeq','\\cong','\\propto','\\ll','\\gg',':=','\\perp','\\parallel','\\mid','\\prec','\\succ']],
 ['Operators',['+','-','\\pm','\\mp','\\times','\\div','\\cdot','\\ast','\\circ','\\bullet','\\oplus','\\otimes','\\odot','\\nabla','\\partial','\\infty','\\star','\\dagger']],
 ['Arrows',['\\to','\\leftarrow','\\leftrightarrow','\\Rightarrow','\\Leftarrow','\\Leftrightarrow','\\mapsto','\\longrightarrow','\\implies','\\iff','\\uparrow','\\downarrow','\\nearrow','\\searrow','\\rightleftharpoons','\\xrightarrow[#?]{#?}']],
 ['Sets & logic',['\\in','\\notin','\\ni','\\subset','\\subseteq','\\supset','\\supseteq','\\cup','\\cap','\\setminus','\\emptyset','\\forall','\\exists','\\nexists','\\neg','\\land','\\lor','\\therefore','\\because','\\mathbb{N}','\\mathbb{Z}','\\mathbb{Q}','\\mathbb{R}','\\mathbb{C}']],
 ['Misc',['\\ldots','\\cdots','\\vdots','\\ddots','\\hbar','\\ell','\\Re','\\Im','\\aleph','\\angle','\\triangle','^{\\circ}','\\prime','\\mathrm{#?}','\\text{#?}','\\mathbf{#@}','\\mathcal{#@}','\\quad']]
];

export const EXAMPLES=[
 "x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}",
 "e^{i\\pi}+1=0",
 "\\int_{-\\infty}^{\\infty}e^{-x^2}\\,dx=\\sqrt{\\pi}",
 "f(x)=\\sum_{n=0}^{\\infty}\\frac{f^{(n)}(a)}{n!}(x-a)^n",
 "R(\\theta)=\\begin{pmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{pmatrix}",
 "\\oint_{\\partial V}\\vec{E}\\cdot d\\vec{A}=\\frac{Q}{\\varepsilon_0}",
 "\\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}",
 "|x|=\\begin{cases}x&x\\ge 0\\\\-x&x<0\\end{cases}"
];

export const COLORS=[['Black','#10131a'],['Carmine','#c1121f'],['Prussian','#0b4f8a'],['Green','#1a7f37'],['Orange','#d9480f'],['Purple','#6f42c1']];
