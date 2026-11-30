// Gera slides.pptx a partir do mesmo conteúdo de slides.html (9 slides, 16:9).
// Coordenadas em px do slide HTML (1280 x 720) -> polegadas (96 px/in, LAYOUT_WIDE).
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("/Users/juliano/.claude/skills/synced/8f381e3d-bcca-4d94-a106-34151e645a28_62f96fc0-44ab-49e6-9f1a-1896b6d39538/pptx/scripts/apply_theme.js");

const OUT = process.argv[2];
const IMG = process.argv[3];

const THEME = {
  name: "T2 FPPD",
  headFontFace: "Arial",
  bodyFontFace: "Arial",
  colors: {
    dk1: "16181D", lt1: "FFFFFF", dk2: "5B6270", lt2: "F6F7F8",
    accent1: "2580DE", accent2: "9DC8F5", accent3: "8A909B", accent4: "E3E5E8",
    accent5: "CFD3D8", accent6: "16181D", hlink: "2580DE", folHlink: "5B6270",
  },
};
const HEX = { ink: "16181D", muted: "5B6270", rule: "E3E5E8", accent: "2580DE" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "T2 FPPD · Multiplicação de matrizes com MPI em Go";
pres.subject = "Vídeo de apresentação do Trabalho 2 de FPPD";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const INK = C.text1, MUTED = C.text2, WHITE = C.background1, PANEL = C.background2;
const ACC = C.accent1, SOFT = C.accent2, FAINT = C.accent3, RULE = C.accent4;
const MONO = "Courier New";

const P = (v) => v / 96;          // px -> in
const pt = (v) => v * 0.75;       // px -> pt

// ---------- layouts ----------
const footerLine = { line: { x: P(40), y: P(678), w: P(1200), h: 0, line: { color: RULE, width: 0.75 } } };
pres.defineSlideMaster({
  title: "CONTEUDO",
  background: { color: WHITE },
  objects: [
    footerLine,
    { placeholder: { options: { name: "title", type: "title", x: P(40), y: P(86), w: P(1200), h: P(58), fontSize: pt(40), bold: true, color: INK, valign: "middle", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CAPA",
  background: { color: WHITE },
  objects: [
    footerLine,
    { placeholder: { options: { name: "title", type: "title", x: P(40), y: P(108), w: P(800), h: P(150), fontSize: pt(58), bold: true, color: INK, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});

// ---------- helpers ----------
let n = 0;
function T(slide, text, o) {
  slide.addText(text, {
    x: P(o.x), y: P(o.y), w: P(o.w), h: P(o.h),
    fontSize: pt(o.size || 15), color: o.color || INK, bold: !!o.bold, italic: !!o.italic,
    fontFace: o.mono ? MONO : undefined, align: o.align || "left", valign: o.valign || "top",
    margin: 0, isTextBox: true, objectName: o.name, paraSpaceAfter: o.psa, lineSpacingMultiple: o.lsm,
    charSpacing: o.cs,
  });
}
const code = (t, extra = {}) => ({ text: t, options: { fontFace: MONO, color: INK, ...extra } });
const run = (t, extra = {}) => ({ text: t, options: extra });

function rect(slide, x, y, w, h, o = {}) {
  const shape = o.radius ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE;
  const opts = { x: P(x), y: P(y), w: P(w), h: P(h), objectName: o.name };
  opts.fill = o.fill ? { color: o.fill, transparency: o.transp || 0 } : { type: "none" };
  opts.line = o.line ? { color: o.line, width: o.lineW || 0.75 } : { type: "none" };
  if (o.radius) opts.rectRadius = Math.min(0.5, o.radius / Math.min(w, h));
  slide.addShape(shape, opts);
}

function header(slide, num, label, name, time) {
  T(slide, num, { x: 40, y: 50, w: 30, h: 22, size: 15, color: ACC, bold: true });
  T(slide, label, { x: 68, y: 50, w: 600, h: 22, size: 15, color: MUTED });
  rect(slide, 1188, 48, 52, 24, { line: RULE, radius: 4 });
  T(slide, time, { x: 1188, y: 48, w: 52, h: 24, size: 13, color: FAINT, mono: true, align: "center", valign: "middle" });
  T(slide, name, { x: 860, y: 50, w: 316, h: 22, size: 15, color: INK, bold: true, align: "right" });
}
function footer(slide, runs) {
  n += 1;
  T(slide, runs, { x: 40, y: 686, w: 1050, h: 18, size: 12.5, color: FAINT });
  T(slide, `${n} / 9`, { x: 1140, y: 686, w: 100, h: 18, size: 12.5, color: FAINT, align: "right" });
}
function lead(slide, text, y = 146) { T(slide, text, { x: 40, y, w: 1180, h: 30, size: 20, color: MUTED }); }

function stat(slide, x, y, w, value, unit, label, o = {}) {
  const h = o.h || 92;
  rect(slide, x, y, 3, h, { fill: o.neutral ? RULE : ACC });
  const vs = o.neutral ? 22 : 38;
  const runs = [run(value, { bold: true, color: INK, fontSize: pt(vs) })];
  if (unit) runs.push(run(" " + unit, { bold: true, color: MUTED, fontSize: pt(20) }));
  T(slide, runs, { x: x + 16, y: y + 2, w, h: o.neutral ? 30 : 46, size: vs, valign: "bottom" });
  T(slide, label, { x: x + 16, y: y + (o.neutral ? 36 : 50), w, h: 42, size: 14.5, color: MUTED });
}

function card(slide, x, y, w, h, k, title) {
  rect(slide, x, y, w, h, { line: RULE, radius: 6, fill: WHITE });
  T(slide, [code(k + "  ", { color: ACC, bold: true, fontSize: pt(13) }), run(title, { bold: true, fontSize: pt(17), color: INK })],
    { x: x + 20, y: y + 18, w: w - 40, h: 26, size: 17 });
}

function closing(slide, x, y, w, h, runs, size) {
  rect(slide, x, y, w, h, { fill: PANEL });
  rect(slide, x, y, 4, h, { fill: ACC });
  T(slide, runs, { x: x + 24, y: y + 12, w: w - 48, h: h - 24, size, color: INK, valign: "middle", lsm: 1.1 });
}

// Diagrama: coordenadas do viewBox SVG -> px do slide.
function G(slide, ox, oy, s) {
  const X = (v) => ox + v * s, Y = (v) => oy + v * s, S = (v) => v * s;
  return {
    rect(x, y, w, h, o = {}) { rect(slide, X(x), Y(y), S(w), S(h), { ...o, radius: o.radius ? S(o.radius) : 0 }); },
    circ(cx, cy, r, o = {}) {
      slide.addShape(pres.shapes.OVAL, {
        x: P(X(cx - r)), y: P(Y(cy - r)), w: P(S(2 * r)), h: P(S(2 * r)),
        fill: o.fill ? { color: o.fill } : { type: "none" },
        line: o.line ? { color: o.line, width: 0.75 } : { type: "none" },
      });
    },
    line(x1, y1, x2, y2, o = {}) {
      const opts = {
        x: P(X(Math.min(x1, x2))), y: P(Y(Math.min(y1, y2))), w: P(S(Math.abs(x2 - x1))), h: P(S(Math.abs(y2 - y1))),
        line: { color: o.color || INK, width: o.w || 1, dashType: o.dash || "solid" },
      };
      if ((x2 - x1) * (y2 - y1) < 0) opts.flipV = true;
      slide.addShape(pres.shapes.LINE, opts);
    },
    text(x, y, str, o = {}) {
      const fs = S(o.size || 12);
      const w = S(o.w || 200);
      const bx = o.anchor === "middle" ? X(x) - w / 2 : X(x);
      T(slide, str, { x: bx, y: Y(y) - fs * 0.95, w, h: fs * 1.3, size: fs, color: o.color || INK, bold: !!o.bold,
        mono: !!o.mono, align: o.anchor === "middle" ? "center" : "left" });
    },
  };
}

function bulletSq(slide, x, y, runs, w) {
  rect(slide, x, y + 8, 8, 8, { fill: ACC });
  T(slide, runs, { x: x + 20, y, w, h: 24, size: 15.5, color: INK });
}

// ---------- 1 · ABERTURA ----------
pres.addSection({ title: "Abertura" });
{
  const s = pres.addSlide({ masterName: "CAPA", sectionTitle: "Abertura" });
  header(s, "01", "Abertura", "Raffaella Aranha", "0:25");
  s.addImage({ path: path.join(IMG, "golang.png"), x: P(810), y: P(96), w: P(430), h: P(430), altText: "Gopher, mascote da linguagem Go, programando num notebook" });
  s.addText("Multiplicação de matrizes com MPI em Go", { placeholder: "title" });
  T(s, "C = A × B com N = 5000, pacote gompi, cluster Atlântica (LAD/PUCRS)", { x: 40, y: 270, w: 1000, h: 32, size: 22, color: MUTED });
  rect(s, 40, 318, 48, 4, { fill: ACC });
  stat(s, 40, 356, 150, "11", "", "configurações,\nde 1 a 4 nós");
  stat(s, 236, 356, 150, "10", "", "repetições por\nconfiguração");
  stat(s, 432, 356, 340, "110", "", [run("execuções medidas,", { breakLine: true }), run("todas com "), code("--exclusive")]);
  const team = [["Raffaella Aranha", "ambiente e jobs"], ["Arthur Pimentel", "versão paralela"], ["Tiago Prudencio", "análise e relatório"], ["Juliano Machado", "slides e vídeo"]];
  team.forEach(([nm, role], i) => {
    T(s, nm, { x: 40 + i * 150, y: 600, w: 145, h: 22, size: 16, color: INK });
    T(s, role, { x: 40 + i * 150, y: 624, w: 145, h: 18, size: 12.5, color: FAINT });
  });
  footer(s, [run("FPPD 98713-04 · Trabalho 2 · conta LAD "), run("fppd32010", { bold: true })]);
  s.addNotes("Raffaella (0:00 – 0:25)\n\nOlá! Somos Raffaella, Arthur, Tiago e Juliano, e este é o nosso Trabalho 2 de FPPD. Paralelizamos a multiplicação de matrizes de 5000 por 5000 com MPI em Go, usando o pacote gompi, e medimos tudo no cluster Atlântica do LAD. Foram 11 configurações, 10 repetições cada, totalizando 110 execuções.");
}

// ---------- 2 · IMPLEMENTAÇÃO ----------
pres.addSection({ title: "Implementação" });
{
  const s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Implementação" });
  header(s, "02", "Implementação", "Arthur Pimentel", "0:55");
  s.addText("Blocos de linhas e coletivas feitas com Send/Recv", { placeholder: "title" });
  T(s, [run("Só o rank 0 gera as matrizes. "), code("geraMatrizes"), run(", "), code("multiplica"), run(" e "), code("verifica"), run(" são as originais.")],
    { x: 40, y: 146, w: 1180, h: 30, size: 20, color: MUTED });

  const cw = (1200 - 32) / 3, cy = 194, ch = 312;
  const cx = [40, 40 + cw + 16, 40 + 2 * (cw + 16)];
  const sv = (i) => { const s2 = Math.min((cw - 40) / 320, 172 / 170); return [cx[i] + 20 + (cw - 40 - 320 * s2) / 2, cy + 50, s2]; };

  // 1 · Divisão
  card(s, cx[0], cy, cw, ch, "1", "Divisão de A");
  {
    const [ox, oy, sc] = sv(0); const g = G(s, ox, oy, sc);
    g.text(10, 14, "A (5000 × 5000), p = 6", { color: MUTED });
    const bands = [[0, 24, ACC, 0], [24, 24, ACC, 18], [48, 23.5, ACC, 36], [71.5, 23.5, SOFT, 0], [95, 23.5, SOFT, 25], [118.5, 23.5, SOFT, 50]];
    bands.forEach(([y, h, c, t]) => g.rect(10, 24 + y, 170, h, { fill: c, transp: t }));
    g.rect(10, 24, 170, 142, { line: INK });
    const ys = [16, 40, 64, 87.5, 111, 134.5], nums = ["834", "834", "833", "833", "833", "833"];
    ys.forEach((y, r) => {
      g.text(18, 24 + y, `rank ${r}`, { color: r < 3 ? WHITE : INK, bold: r < 3 });
      g.text(192, 24 + y, nums[r], { mono: true });
    });
    g.text(232, 52, "+1 linha", { color: MUTED, size: 11.5 });
    g.text(232, 66, "(N mod p = 2)", { color: MUTED, size: 11.5 });
  }
  T(s, "Um bloco de linhas seguidas por processo; os primeiros ganham uma linha a mais. Cada linha de C só depende da sua linha de A e de B inteira.",
    { x: cx[0] + 20, y: cy + 228, w: cw - 40, h: 70, size: 15, color: MUTED });

  // 2 · Árvore
  card(s, cx[1], cy, cw, ch, "2", "B para todos");
  {
    const [ox, oy, sc] = sv(1); const g = G(s, ox, oy, sc);
    g.text(10, 14, "árvore binomial, p = 8 → 3 etapas", { color: MUTED, w: 300 });
    g.line(30, 52, 190, 92, { w: 1.3 });
    g.line(30, 52, 110, 92, { w: 1.3, dash: "dash" });
    g.line(190, 92, 270, 132, { w: 1.3, dash: "dash" });
    [[30, 52, 70, 132], [110, 92, 150, 132], [190, 92, 230, 132], [270, 132, 300, 154]].forEach(([a, b, c, d]) => g.line(a, b, c, d, { w: 1.3, color: FAINT }));
    [[30, 52, 13, ACC, "0", true], [190, 92, 13, ACC, "4", true], [110, 92, 13, SOFT, "2"], [270, 132, 13, SOFT, "6"],
     [70, 132, 12, null, "1"], [150, 132, 12, null, "3"], [230, 132, 12, null, "5"], [302, 158, 10, null, "7"]].forEach(([x, y, r, f, t, light]) => {
      g.circ(x, y, r, f ? { fill: f } : { fill: WHITE, line: INK });
      g.text(x, y + 4, t, { anchor: "middle", w: 26, bold: true, color: light ? WHITE : INK, size: r === 10 ? 11 : 12 });
    });
    g.text(60, 36, "— etapa 1", { color: MUTED, size: 11, w: 80 });
    g.text(140, 36, "- - etapa 2", { color: MUTED, size: 11, w: 80 });
    g.text(226, 36, "— etapa 3", { color: FAINT, size: 11, w: 80 });
  }
  T(s, [run("B tem 200 MB e vai por "), run("broadcast", { italic: true }), run(" em árvore binomial: ⌈log₂ p⌉ etapas em vez de p − 1 envios do rank 0.")],
    { x: cx[1] + 20, y: cy + 228, w: cw - 40, h: 70, size: 15, color: MUTED });

  // 3 · Envio e coleta
  card(s, cx[2], cy, cw, ch, "3", "A sai, C volta");
  {
    const [ox, oy, sc] = sv(2); const g = G(s, ox, oy, sc);
    g.text(10, 14, "envio e coleta pelo rank 0", { color: MUTED, w: 300 });
    g.rect(10, 62, 74, 46, { fill: ACC, radius: 4 });
    g.text(47, 89, "rank 0", { anchor: "middle", w: 70, bold: true, color: WHITE });
    [[32, "rank 1"], [70, "rank 2"], [108, "rank p−1"]].forEach(([y, t]) => {
      g.rect(226, y, 84, 30, { fill: WHITE, line: INK, radius: 4 });
      g.text(268, y + 19, t, { anchor: "middle", w: 80, bold: true });
    });
    [[84, 72, 222, 44], [84, 80, 222, 82], [84, 88, 222, 118]].forEach(([a, b, c, d]) => g.line(a, b, c, d, { color: ACC, w: 1.6 }));
    [[222, 54, 84, 80], [222, 92, 84, 94], [222, 128, 84, 102]].forEach(([a, b, c, d]) => g.line(a, b, c, d, { color: FAINT, w: 1.6, dash: "dash" }));
    g.line(20, 158, 50, 158, { color: ACC, w: 1.6 }); g.text(56, 162, "bloco de A", { color: MUTED, size: 11, w: 80 });
    g.line(140, 158, 170, 158, { color: FAINT, w: 1.6, dash: "dash" }); g.text(176, 162, "bloco de C (posição final)", { color: MUTED, size: 11, w: 150 });
  }
  T(s, [run("O gompi não tem coletivas: tudo com "), code("Send"), run("/"), code("Recv"), run(". Checksum igual ao sequencial em "), run("100/100", { bold: true, color: INK }), run(" execuções.")],
    { x: cx[2] + 20, y: cy + 228, w: cw - 40, h: 70, size: 15, color: MUTED });

  closing(s, 40, 522, 1200, 76, [run("Cada processo recebe um bloco de linhas de A e chama a "), code("multiplica"),
    run(" original, sem trocar dados durante o cálculo. Como o gompi não tem coletivas, tudo usa "), code("Send"), run("/"), code("Recv"),
    run(": B vai a todos pela árvore, os blocos de A saem do rank 0 e os de C voltam direto à posição certa.")], 16.5);
  footer(s, [run("Fonte: "), code("paralelo/main.go", { color: FAINT }), run(", relatório seção 2")]);
  s.addNotes("Arthur (0:25 – 1:20)\n\nA matriz A é dividida em blocos de linhas contíguas, um por processo. Quando N não é divisível, os primeiros processos ganham uma linha a mais, então qualquer número de processos funciona. Escolhemos linhas porque cada linha de C só depende da linha de A e da matriz B inteira: cada processo chama a função multiplica original, sem trocar dados durante o cálculo.\n\nSó o rank 0 gera as matrizes. Como o gompi não tem operações coletivas, montamos tudo com Send e Recv: a B, que tem 200 megabytes, vai para todos por um broadcast em árvore binomial; os blocos de A saem do rank 0 para cada processo; e os blocos de C voltam direto para a posição certa. Em todas as 100 execuções paralelas o checksum foi igual ao da versão sequencial.");
}

// ---------- 3 · AMBIENTE E DESAFIOS ----------
pres.addSection({ title: "Ambiente e desafios" });
{
  const s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Ambiente e desafios" });
  header(s, "03", "Ambiente e desafios", "Raffaella Aranha", "0:40");
  s.addText("Um nó: 8 núcleos, 16 threads. Uma conta: 2 jobs na fila", { placeholder: "title" });
  const cw = 584;
  card(s, 40, 170, cw, 490, "nó", "Atlântica · 2× Xeon E5520");
  {
    const sc = (cw - 40) / 470; const g = G(s, 60, 250, sc);
    [[10, "socket 0", "CPUs pares"], [245, "socket 1", "CPUs ímpares"]].forEach(([x0, a, b]) => {
      g.rect(x0, 10, 215, 170, { fill: PANEL, line: RULE, radius: 6 });
      g.text(x0 + 14, 34, a, { bold: true, w: 70 });
      g.text(x0 + 80, 34, b, { color: MUTED, size: 11, w: 120 });
      [[0, 0], [100, 0], [0, 66], [100, 66]].forEach(([cx, cy]) => {
        g.rect(x0 + 14 + cx, 48 + cy, 88, 54, { fill: WHITE, line: INK, radius: 3 });
        g.rect(x0 + 22 + cx, 58 + cy, 32, 34, { fill: SOFT });
        g.rect(x0 + 62 + cx, 58 + cy, 32, 34, { fill: SOFT });
      });
    });
    g.rect(10, 196, 10, 14, { fill: WHITE, line: INK }); g.text(26, 208, "núcleo físico", { color: MUTED, size: 11, w: 90 });
    g.rect(120, 196, 10, 14, { fill: SOFT }); g.text(136, 208, "thread (Hyper-Threading)", { color: MUTED, size: 11, w: 160 });
    g.text(10, 238, "L3 16 MB · 16 GB RAM · 2 nós NUMA", { color: MUTED, size: 12.5, w: 300 });
  }
  const tasks = [
    [[run("Fila de 2 jobs, uma conta", { bold: true })], [run("O "), code("submeter.sh"), run(" fica no frontend e submete o próximo job quando abre vaga.")], "fila"],
    [[run("1×32 com ", { bold: true }), code("--oversubscribe", { bold: true })], [run("O Slurm reserva no máximo 16 tarefas por nó.")], "cpu"],
    [[run("Medição válida", { bold: true })], [code("--exclusive"), run(", 10 repetições e "), code(".out"), run(" guardados sem edição.")], "lock"],
  ];
  const ys = [300, 410, 508];
  tasks.forEach(([t1, t2, ic], i) => {
    const y = ys[i], ix = 660;
    rect(s, ix, y, 34, 34, { fill: PANEL, radius: 6 });
    const k = 22 / 24, X = (v) => ix + 6 + v * k, Y = (v) => y + 6 + v * k;
    if (ic === "fila") { [[5, ACC], [11, ACC], [17, SOFT]].forEach(([yy, c]) => rect(s, X(3), Y(yy), 18 * k, 4 * k, { fill: c })); }
    if (ic === "cpu") { [[3, 3], [13, 3], [3, 13], [13, 13]].forEach(([a, b]) => rect(s, X(a), Y(b), 8 * k, 8 * k, { fill: ACC })); rect(s, X(9), Y(9), 6 * k, 6 * k, { fill: SOFT }); }
    if (ic === "lock") { rect(s, X(8), Y(3), 8 * k, 9 * k, { line: ACC, lineW: 1.5, radius: 4 * k }); rect(s, X(5), Y(10), 14 * k, 11 * k, { fill: ACC }); }
    T(s, t1, { x: 712, y: y - 2, w: 528, h: 26, size: 18, color: INK });
    T(s, t2, { x: 712, y: y + 26, w: 528, h: 48, size: 15.5, color: MUTED });
    if (i < 2) s.addShape(pres.shapes.LINE, { x: P(660), y: P(y + 88), w: P(580), h: 0, line: { color: RULE, width: 0.75 } });
  });
  footer(s, [run("Fonte: "), code("lscpu", { color: FAINT }), run(" (job 47726), "), code("guia/acesso-lad.md", { color: FAINT }), run(", "), code("jobs/", { color: FAINT }), run(", relatório seção 3")]);
  s.addNotes("Raffaella (1:20 – 2:00)\n\nCada nó do Atlântica tem dois processadores Xeon com 4 núcleos e Hyper-Threading, ou seja, 8 núcleos e 16 threads. Tivemos alguns desafios. O cluster só aceita 2 jobs na fila por conta, e o grupo tinha uma conta só; então escrevemos um script que fica no frontend e submete o próximo job assim que abre vaga. O 1×32 precisou de oversubscribe, porque o Slurm reserva no máximo 16 tarefas por nó. E, para cada medição valer, todos os jobs rodaram com exclusive, 10 repetições, e os arquivos de saída foram guardados sem edição.");
}

// ---------- 4 · TABELA ----------
pres.addSection({ title: "Resultados" });
{
  const s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Resultados" });
  header(s, "04", "Resultados · tabela", "Tiago Prudencio", "0:25");
  s.addText("Melhor resultado: 4×8, 18,5 s, speedup 9,48×", { placeholder: "title" });
  const rows = [
    ["sequencial", "1", "175,681", "1,00", "100,0 %", "ref"], ["1×2", "2", "129,938", "1,35", "67,6 %"], ["1×4", "4", "124,614", "1,41", "35,2 %"],
    ["1×6", "6", "83,811", "2,10", "34,9 %"], ["1×8", "8", "63,999", "2,75", "34,3 %"], ["2×8", "16", "40,328", "4,36", "27,2 %"],
    ["4×8", "32", "18,526", "9,48", "29,6 %", "hi"], ["2×4", "8", "63,739", "2,76", "34,5 %", "sep"], ["4×2", "8", "36,275", "4,84", "60,5 %"],
    ["1×16", "16", "68,606", "2,56", "16,0 %", "sep"], ["1×32", "32", "74,672", "2,35", "7,4 %"],
  ];
  const none = { type: "none" }, thin = { type: "solid", pt: 0.75, color: HEX.rule }, thick = { type: "solid", pt: 1.5, color: HEX.rule };
  const head = ["CONFIG.", "PROC.", "MEDIANA (S)", "SPEEDUP", "EFICIÊNCIA"].map((t, i) => ({
    text: t, options: { bold: true, color: MUTED, fontSize: pt(12.5), align: i ? "right" : "left", charSpacing: 0.5,
      border: [none, none, { type: "solid", pt: 1.5, color: HEX.ink }, none] } }));
  const body = rows.map((r) => r.slice(0, 5).map((t, i) => {
    const kind = r[5];
    const o = { align: i ? "right" : "left", fontSize: pt(15), color: kind === "ref" ? MUTED : INK,
      border: [kind === "sep" ? thick : none, none, thin, none] };
    if (kind === "hi") Object.assign(o, { fill: { color: ACC }, color: WHITE, bold: true });
    return { text: t, options: o };
  }));
  s.addTable([head, ...body], { x: P(40), y: P(176), w: P(757), colW: [150, 110, 172, 150, 175].map(P), rowH: P(30.5), margin: [0.02, 0.12, 0.02, 0.12], valign: "middle", objectName: "Tabela de resultados" });
  T(s, "Speedup = tempo sequencial ÷ tempo da configuração. Eficiência = speedup ÷ processos. Grupos: escalabilidade (1×2 a 4×8), rede (2×4 e 4×2, comparados ao 1×8) e processos por núcleo (1×16 e 1×32).",
    { x: 40, y: 556, w: 757, h: 46, size: 14.5, color: MUTED });
  const sx = 940;
  stat(s, sx, 214, 220, "175,7", "s", [run("T"), run("seq", { subscript: true }), run(", mediana\nde 10 execuções")]);
  stat(s, sx, 326, 220, "0,37", "%", "fração sequencial f\n(geração: 0,65 s)");
  stat(s, sx, 438, 220, "≈ 270", "", "teto de Amdahl 1/f", { h: 74 });
  stat(s, sx, 538, 240, "< 1,5 %", "", "variação entre repetições,\nexceto 1×32 (9,3 %)", { neutral: true, h: 82 });
  footer(s, [run("Mediana de 10 execuções por configuração · "), code("resultados/tabela.md", { color: FAINT }), run(" · relatório Tabela 1")]);
  s.addNotes("Tiago (2:00 – 2:25)\n\nA versão sequencial leva 175,7 segundos. A geração das matrizes, que é a única parte sequencial, leva 0,65 segundo, então a fração sequencial é 0,37 % e o teto de Amdahl fica em torno de 270. O melhor resultado foi o 4×8, com 32 processos: 18,5 segundos, speedup de 9,48. As repetições variaram menos de 1,5 %, exceto no 1×32.");
}

// ---------- 5 e 6 · GRÁFICOS ----------
function twoCharts(num, label, title, left, right, foot, notes) {
  const s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Resultados" });
  header(s, num, label, "Tiago Prudencio", "0:25");
  s.addText(title, { placeholder: "title" });
  [left, right].forEach(([file, iw, ih, alt, capB, capT], i) => {
    const x = i ? 652 : 40, w = 588, y = 176, h = 390;
    rect(s, x, y, w, h, { line: RULE, radius: 6, fill: WHITE });
    const k = Math.min((w - 16) / iw, (h - 16) / ih), dw = iw * k, dh = ih * k;
    s.addImage({ path: path.join(IMG, file), x: P(x + (w - dw) / 2), y: P(y + (h - dh) / 2), w: P(dw), h: P(dh), altText: alt });
    T(s, [run(capB + " ", { bold: true, color: INK }), ...capT], { x, y: 578, w, h: 46, size: 14.5, color: MUTED });
  });
  footer(s, foot);
  s.addNotes(notes);
}
twoCharts("05", "Resultados · speedup e eficiência", "Amdahl previa 28,7× com 32 processos; medimos 9,48×",
  ["speedup.png", 1280, 960, "Speedup log-log com ideal e Amdahl", "Speedup (log-log):", [run("o medido fica a um terço do previsto por Amdahl.")]],
  ["eficiencia.png", 1280, 880, "Eficiência da série de escalabilidade", "Eficiência:", [run("67,6 % no 1×2, depois entre 27 e 35 %. O tempo cai até o 4×8, o "), run("sweet spot", { italic: true }), run(" da série.")]],
  [run("Série de escalabilidade · "), code("graficos/speedup.png", { color: FAINT }), run(", "), code("graficos/eficiencia.png", { color: FAINT })],
  "Tiago (2:25 – 2:50)\n\nNo gráfico log-log dá para ver a distância: para 32 processos, Amdahl prevê 28,7, e medimos 9,48, um terço. A melhor eficiência é do 1×2, com 68 %; depois ela fica entre 27 e 35 %. Mesmo assim o tempo continua caindo até o 4×8, que é o sweet spot desta série.");
twoCharts("06", "Resultados · fases", "Espalhar em mais nós ajudou; empilhar no mesmo nó, não",
  ["fases_rede.png", 1800, 1120, "Fases da série de rede", "Rede (8 processos):", [run("4×2 leva 36 s, quase metade do 1×8 (64 s). A comunicação custa só 1 a 2\u00A0s.")]],
  ["fases_proc_nucleo.png", 1800, 1120, "Fases da série de processos por núcleo", "Processos por núcleo (1 nó):", [run("64 s (1×8) → 69 s (1×16) → 75 s (1×32). O Hyper\u2011Threading não compensou.")]],
  [run("Mediana de 10 execuções por fase · "), code("graficos/fases_rede.png", { color: FAINT }), run(", "), code("graficos/fases_proc_nucleo.png", { color: FAINT })],
  "Tiago (2:50 – 3:15)\n\nNa série de rede, com 8 processos, o 4×2 levou 36 segundos, quase metade do 1×8, mesmo usando a rede. A comunicação custa só 1 a 2 segundos. Já na série de processos por núcleo, passar de 8 para 16 e 32 processos no mesmo nó piora: 64, 69 e 75 segundos. O Hyper-Threading não compensou.");

// ---------- 7 · GARGALO ----------
pres.addSection({ title: "Gargalo e anomalias" });
{
  const s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Gargalo e anomalias" });
  header(s, "07", "Gargalo e anomalias", "Juliano Machado", "0:40");
  s.addText("O limite é a banda de memória por socket", { placeholder: "title" });
  lead(s, "Cada linha de C percorre B inteira: 200 MB, contra 16 MB de L3. Um socket satura com cerca de 2 processos.");
  const lw = 578;
  card(s, 40, 196, lw, 268, "1×4", "O OpenMPI enche primeiro o socket 0");
  {
    const sc = Math.min((lw - 40) / 320, 160 / 150), ox = 60 + (lw - 40 - 320 * sc) / 2; const g = G(s, ox, 248, sc);
    g.rect(4, 6, 150, 108, { fill: PANEL, line: RULE, radius: 5 });
    g.rect(166, 6, 150, 108, { fill: PANEL, line: RULE, radius: 5 });
    g.text(16, 26, "socket 0", { bold: true, w: 100 }); g.text(178, 26, "socket 1", { bold: true, w: 100 });
    [[16, 36, "P0"], [84, 36, "P1"], [16, 74, "P2"], [84, 74, "P3"]].forEach(([x, y, t]) => {
      g.rect(x, y, 58, 32, { fill: ACC, radius: 3 });
      g.text(x + 29, y + 21, t, { anchor: "middle", w: 50, bold: true, color: WHITE });
    });
    [[178, 36], [246, 36], [178, 74], [246, 74]].forEach(([x, y]) => g.rect(x, y, 58, 32, { fill: WHITE, line: INK, radius: 3 }));
    g.text(4, 138, "--report-bindings: ranks 0 a 3 no socket 0", { color: MUTED, size: 11, w: 300 });
  }
  T(s, "Por isso o 1×4 (124,6 s) quase empata com o 1×2 (129,9 s).", { x: 60, y: 424, w: lw - 40, h: 24, size: 15.5, color: MUTED });
  bulletSq(s, 40, 484, [run("1×6:", { bold: true }), run(" socket 0 leva 82 s; socket 1, 43 s.")], lw - 20);
  bulletSq(s, 40, 518, [run("4×8:", { bold: true }), run(" "), code("atlantica10"), run(" calcula em 9 s, contra 15 s nos outros.")], lw - 20);
  bulletSq(s, 40, 552, [run("2×8:", { bold: true }), run(" distribuição de 7 s; suspeita no enlace entre dois nós.")], lw - 20);
  const fx = 40 + lw + 24, fw = 1240 - fx, fh = 460, ih = 448, iw = ih * 1360 / 1040;
  rect(s, fx, 196, fw, fh, { line: RULE, radius: 6, fill: WHITE });
  s.addImage({ path: path.join(IMG, "calculo_por_processo.png"), x: P(fx + (fw - iw) / 2), y: P(196 + 6), w: P(iw), h: P(ih), altText: "Tempo de cálculo do processo mais rápido e mais lento por configuração" });
  footer(s, [run("Fonte: "), code("--report-bindings", { color: FAINT }), run(" nos "), code(".out", { color: FAINT }), run(", "), code("calculo_ranks.csv", { color: FAINT }), run(", relatório seção 5")]);
  s.addNotes("Juliano (3:15 – 3:55)\n\nO que explica tudo isso? Cada linha de C percorre a B inteira, 200 megabytes, muito mais que os 16 de cache. Então o cálculo é limitado pela banda de memória de cada socket, que satura com uns 2 processos. E o OpenMPI enche primeiro o socket 0. Por isso o 1×4 quase empata com o 1×2, e no 1×6 os processos do socket 0 levam 82 segundos e os do socket 1, só 43.\n\n(opcional) Vimos também duas anomalias: o nó atlantica10 calcula em 9 segundos, contra 15 nos outros, e a distribuição do 2×8 levou 7 segundos, provavelmente pelo enlace entre dois nós.");
}

// ---------- 8 · CONCLUSÃO ----------
pres.addSection({ title: "Conclusão" });
{
  const s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Conclusão" });
  header(s, "08", "Conclusão", "Arthur Pimentel", "0:25");
  s.addText("Escala com sockets, não com núcleos", { placeholder: "title" });
  lead(s, "O tempo cai com o número de sockets em uso: 4×2 (36 s) vence 1×8 (64 s) com os mesmos 8 processos.");
  const w = (1200 - 44) / 3;
  [["100/100", "execuções paralelas com o resultado correto"], ["9,48×", "de speedup no 4×8 (18,5 s)"], ["banda", "de memória por socket limita, não a fração sequencial"]].forEach(([v, l], i) => {
    const x = 40 + i * (w + 22);
    rect(s, x, 232, w, 4, { fill: ACC });
    T(s, v, { x, y: 252, w, h: 56, size: 46, bold: true, color: INK });
    T(s, l, { x, y: 314, w, h: 52, size: 18, color: MUTED });
  });
  closing(s, 40, 400, 1200, 96, "A versão paralela deu o resultado correto nas 100 execuções e chegou a 9,48× no 4×8. O limite não é a fração sequencial, mas a banda de memória: o desempenho cresce com o número de sockets, não de núcleos.", 19);
  rect(s, 40, 530, 1200, 62, { fill: PANEL, radius: 6 });
  T(s, "Próximos passos", { x: 60, y: 530, w: 150, h: 62, size: 15, bold: true, valign: "middle" });
  let cx = 214;
  [["--map-by socket", 160, true], ["blocos 2D", 100, false], ["repetir 2×8 e 4×8 em outros nós", 262, false]].forEach(([t, cw, mono]) => {
    rect(s, cx, 546, cw, 30, { fill: WHITE, line: RULE, radius: 4 });
    T(s, t, { x: cx, y: 546, w: cw, h: 30, size: 15, mono, align: "center", valign: "middle" });
    cx += cw + 12;
  });
  footer(s, "Fonte: relatório seção 6");
  s.addNotes("Arthur (3:55 – 4:20)\n\nConcluindo: a versão paralela deu o resultado correto em todas as execuções e chegou a um speedup de 9,48. O que limita não é a fração sequencial, mas a banda de memória: o tempo cai com o número de sockets, não de núcleos. Com mais tempo, testaríamos distribuir os processos entre os dois sockets e dividir em blocos 2D.");
}

// ---------- 9 · REFERÊNCIAS ----------
pres.addSection({ title: "Referências" });
{
  const s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: "Referências" });
  header(s, "09", "Referências", "Juliano Machado", "0:15");
  s.addText("Referências", { placeholder: "title" });
  const item = (x, y, h, label, runs) => {
    rect(s, x, y, 2, h, { fill: RULE });
    T(s, label.toUpperCase(), { x: x + 16, y, w: 560, h: 16, size: 12, bold: true, color: ACC, cs: 1 });
    T(s, runs, { x: x + 16, y: y + 20, w: 560, h: h - 20, size: 15.5, color: INK });
  };
  item(40, 180, 66, "Aulas", "17 (MPI em Go), 18 (métricas de desempenho) e 19 (cluster do LAD). FPPD 98713-04, PUCRS, 2026.");
  item(40, 264, 44, "Exemplos", [run("mvneves/lad-go-mpi "), run("github.com/mvneves/lad-go-mpi", { color: MUTED })]);
  item(40, 326, 44, "Biblioteca", [run("Pacote gompi "), run("github.com/mvneves/gompi", { color: MUTED })]);
  item(660, 180, 44, "Cluster", [run("Manual do LAD "), run("lad-pucrs.github.io/docs", { color: MUTED })]);
  item(660, 242, 66, "MPI", [run("Documentação do OpenMPI 4.1, "), code("mpirun"), run("\nopen-mpi.org/doc/v4.1/man1/mpirun.1.php", { color: MUTED })]);
  item(660, 326, 66, "Ferramentas de IA", [run("Claude (Anthropic), modelo Claude Opus. "), run("Etapas e finalidade na seção 7 do relatório.", { color: MUTED })]);
  footer(s, "");
  s.addNotes("Juliano (4:20 – 4:35)\n\nNossas referências foram as aulas 17 a 19, os exemplos do lad-go-mpi, o pacote gompi, o manual do LAD e a documentação do OpenMPI. O uso de ferramentas de IA está descrito no relatório. Obrigado!");
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("ok", OUT);
})();
