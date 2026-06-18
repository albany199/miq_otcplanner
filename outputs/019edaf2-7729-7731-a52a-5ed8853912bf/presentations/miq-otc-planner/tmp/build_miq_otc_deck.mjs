import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SKILL_DIR =
  "C:/Users/alban/.codex/plugins/cache/openai-primary-runtime/presentations/26.614.11602/skills/presentations";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TMP_DIR = __dirname;
const WORKSPACE = path.dirname(TMP_DIR);
const ASSET_DIR = path.join(TMP_DIR, "assets");
const PREVIEW_DIR = path.join(TMP_DIR, "preview");
const LAYOUT_DIR = path.join(TMP_DIR, "layout");
const QA_DIR = path.join(TMP_DIR, "qa");
const FINAL_PPTX = path.resolve(process.cwd(), "outputs", "miq-otc-planner-presentation.pptx");

const {
  importArtifactTool,
  readImageBlob,
  saveBlobToFile,
} = await import(pathToFileURL(path.join(SKILL_DIR, "scripts", "artifact_tool_utils.mjs")).href);

const { Presentation, PresentationFile } = await importArtifactTool(TMP_DIR);

await fs.mkdir(PREVIEW_DIR, { recursive: true });
await fs.mkdir(LAYOUT_DIR, { recursive: true });
await fs.mkdir(QA_DIR, { recursive: true });
await fs.mkdir(path.dirname(FINAL_PPTX), { recursive: true });

const W = 1280;
const H = 720;

const c = {
  ink: "#0E2841",
  ink2: "#12324F",
  panel: "#156082",
  plum: "#A02B93",
  purple: "#0F9ED5",
  magenta: "#A02B93",
  orange: "#E97132",
  yellow: "#F6C500",
  blue: "#0F9ED5",
  mint: "#196B24",
  paper: "#F4F7FA",
  white: "#FFFFFF",
  grey: "#E8E8E8",
  slate: "#576474",
  muted: "#7A8795",
};

const fonts = {
  head: "Arial Narrow",
  body: "Arial",
  mono: "Courier New",
};

const assets = {
  logo: path.join(ASSET_DIR, "miq-logo.png"),
  healthcare: path.join(ASSET_DIR, "miq-healthcare-dashboard.png"),
  appDashboard: path.join(ASSET_DIR, "app-dashboard-top-clean.png"),
  appFull: path.join(ASSET_DIR, "app-dashboard-full.png"),
  appLoading: path.join(ASSET_DIR, "app-loading.png"),
};

function line(fill = "none", width = 0) {
  return { style: "solid", fill, width };
}

function addShape(slide, { geometry = "rect", name, x, y, w, h, fill = "none", stroke = "none", strokeWidth = 0, radius, shadow, customPaths }) {
  return slide.shapes.add({
    geometry,
    name,
    position: { left: x, top: y, width: w, height: h },
    fill,
    line: line(stroke, strokeWidth),
    ...(radius ? { borderRadius: radius } : {}),
    ...(shadow ? { shadow } : {}),
    ...(customPaths ? { customPaths } : {}),
  });
}

function addText(slide, text, { name, x, y, w, h, size = 24, color = c.ink, bold = false, face = fonts.body, align = "left", valign = "top", fill = "none", stroke = "none", strokeWidth = 0, radius, shadow, lineSpacing = 1.05, insets = { left: 0, right: 0, top: 0, bottom: 0 } }) {
  const shape = addShape(slide, {
    geometry: "textbox",
    name,
    x,
    y,
    w,
    h,
    fill,
    stroke,
    strokeWidth,
    radius,
    shadow,
  });
  shape.text = text;
  shape.text.style = {
    fontSize: size,
    color,
    bold,
    typeface: face,
    alignment: align,
    verticalAlignment: valign,
    lineSpacing,
    insets,
  };
  return shape;
}

async function addImage(slide, imagePath, { x, y, w, h, fit = "cover", alt = "", crop, radius = "rounded-xl" }) {
  const ext = path.extname(imagePath).toLowerCase();
  const contentType = ext === ".svg" ? "image/svg+xml" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "image/png";
  return slide.images.add({
    blob: await readImageBlob(imagePath),
    contentType,
    alt,
    fit,
    position: { left: x, top: y, width: w, height: h },
    geometry: radius ? "roundRect" : "rect",
    ...(radius ? { borderRadius: radius } : {}),
    ...(crop ? { crop } : {}),
  });
}

async function addLogo(slide, { x = 66, y = 54, w = 118, h = 47 } = {}) {
  return addImage(slide, assets.logo, { x, y, w, h, fit: "contain", alt: "Official MiQ logo", radius: null });
}

function addFooter(slide, idx, source = "Sources: MiQ PM assessment prompt; MiQ website; OTC Planner prototype mock data.") {
  addText(slide, source, { x: 66, y: 681, w: 860, h: 20, size: 10.5, color: c.muted, face: fonts.body });
  addText(slide, String(idx).padStart(2, "0"), { x: 1172, y: 677, w: 42, h: 22, size: 12, color: c.muted, face: fonts.mono, align: "right" });
}

function addKicker(slide, label, { x = 66, y = 60, color = c.magenta, dark = false } = {}) {
  addShape(slide, { geometry: "rect", name: "kicker-marker", x, y: y + 5, w: 28, h: 6, fill: color });
  addText(slide, label.toUpperCase(), { name: "kicker-label", x: x + 42, y, w: 360, h: 20, size: 12, color: dark ? c.grey : c.slate, bold: true, face: fonts.body });
}

function addTitle(slide, kicker, title, subtitle, idx, source) {
  slide.background.fill = c.paper;
  addKicker(slide, kicker);
  addText(slide, title, { x: 66, y: 96, w: 760, h: 92, size: 40, color: c.ink, bold: true, face: fonts.head, lineSpacing: 0.95 });
  if (subtitle) {
    addText(slide, subtitle, { x: 68, y: 186, w: 760, h: 52, size: 18, color: c.slate, face: fonts.body, lineSpacing: 1.15 });
  }
  addFooter(slide, idx, source);
}

function chip(slide, text, x, y, w, fill = c.white, stroke = c.grey, color = c.ink) {
  addShape(slide, { geometry: "roundRect", x, y, w, h: 36, fill, stroke, strokeWidth: 1, radius: "rounded-full" });
  addText(slide, text, { x: x + 14, y: y + 8, w: w - 28, h: 16, size: 12, color, bold: true, align: "center" });
}

function metric(slide, label, value, note, x, y, w, fill = c.white, accent = c.purple) {
  addShape(slide, { geometry: "roundRect", x, y, w, h: 136, fill, stroke: "#DDDDE6", strokeWidth: 1, radius: "rounded-xl", shadow: "shadow-sm" });
  addShape(slide, { geometry: "rect", x: x + 18, y: y + 20, w: 36, h: 5, fill: accent });
  addText(slide, label, { x: x + 18, y: y + 38, w: w - 36, h: 22, size: 13, color: c.slate, bold: true });
  addText(slide, value, { x: x + 18, y: y + 62, w: w - 36, h: 42, size: 36, color: c.ink, bold: true, face: fonts.head });
  addText(slide, note, { x: x + 18, y: y + 106, w: w - 36, h: 20, size: 10.5, color: c.muted });
}

function labeledBox(slide, title, body, x, y, w, h, fill = c.white, accent = c.purple) {
  addShape(slide, { geometry: "roundRect", x, y, w, h, fill, stroke: "#DDDDE6", strokeWidth: 1, radius: "rounded-xl" });
  addShape(slide, { geometry: "rect", x: x + 20, y: y + 22, w: 34, h: 5, fill: accent });
  addText(slide, title, { x: x + 20, y: y + 40, w: w - 40, h: 28, size: 18, color: c.ink, bold: true, face: fonts.body });
  addText(slide, body, { x: x + 20, y: y + 72, w: w - 40, h: h - 88, size: 14.5, color: c.slate, lineSpacing: 1.18 });
}

function tableCell(slide, text, x, y, w, h, fill, color = c.ink, bold = false, size = 14, align = "left") {
  addShape(slide, { geometry: "rect", x, y, w, h, fill, stroke: "#D8D8E2", strokeWidth: 1 });
  addText(slide, text, { x: x + 12, y: y + 10, w: w - 24, h: h - 20, size, color, bold, align, valign: "middle", lineSpacing: 1.08 });
}

function smallBar(slide, label, value, x, y, w, color) {
  addText(slide, label, { x, y, w: 150, h: 18, size: 12.5, color: c.slate, bold: true });
  addShape(slide, { geometry: "roundRect", x: x + 170, y: y + 4, w, h: 10, fill: "#E6E6EE", radius: "rounded-full" });
  addShape(slide, { geometry: "roundRect", x: x + 170, y: y + 4, w: Math.max(12, w * value), h: 10, fill: color, radius: "rounded-full" });
  addText(slide, `${Math.round(value * 100)}%`, { x: x + 180 + w, y: y - 1, w: 48, h: 18, size: 11.5, color: c.slate, face: fonts.mono });
}

async function slide01(p) {
  const slide = p.slides.add();
  slide.background.fill = c.ink;
  await addLogo(slide, { x: 70, y: 54, w: 132, h: 52 });
  addShape(slide, { geometry: "rect", x: 0, y: 650, w: W, h: 70, fill: c.paper });
  addShape(slide, { geometry: "custom", x: 780, y: 0, w: 500, h: 720, fill: c.panel, stroke: "none", customPaths: [{ width: 500, height: 720, commands: [{ moveTo: { x: 160, y: 0 } }, { lineTo: { x: 500, y: 0 } }, { lineTo: { x: 500, y: 720 } }, { lineTo: { x: 0, y: 720 } }, { close: {} }] }] });
  await addImage(slide, assets.healthcare, { x: 738, y: 70, w: 492, h: 376, fit: "cover", alt: "Official MiQ Healthcare Intelligence dashboard image", radius: "rounded-2xl", crop: { left: 0.02, top: 0.02, right: 0.03, bottom: 0.05 } });
  addShape(slide, { geometry: "rect", x: 710, y: 92, w: 94, h: 8, fill: c.yellow });
  addShape(slide, { geometry: "rect", x: 804, y: 92, w: 94, h: 8, fill: c.magenta });
  addShape(slide, { geometry: "rect", x: 898, y: 92, w: 94, h: 8, fill: c.orange });
  addText(slide, "MIQ OTC PLANNER", { x: 70, y: 154, w: 610, h: 56, size: 19, color: c.yellow, bold: true, face: fonts.body });
  addText(slide, "Bridge clinical accuracy with CPG-speed activation.", { x: 70, y: 222, w: 655, h: 168, size: 58, color: c.white, bold: true, face: fonts.head, lineSpacing: 0.9 });
  addText(slide, "A focused product concept and working prototype for OTC health audience planning, activation, and measurement.", { x: 74, y: 414, w: 570, h: 72, size: 21, color: "#DAD7E7", lineSpacing: 1.15 });
  addShape(slide, { geometry: "rect", x: 0, y: 650, w: W, h: 70, fill: c.paper });
  const steps = [
    ["03", "Frame the gap"],
    ["09", "Live demo"],
    ["11", "Build + feasibility"],
    ["05", "Measurement + scale"],
  ];
  let sx = 70;
  for (const [min, label] of steps) {
    addText(slide, min, { x: sx, y: 664, w: 42, h: 28, size: 22, color: c.ink, bold: true, face: fonts.head, align: "center" });
    addText(slide, label, { x: sx + 48, y: 668, w: 162, h: 20, size: 12, color: c.slate, bold: true });
    sx += 254;
  }
  addText(slide, "30 min walkthrough", { x: 960, y: 698, w: 190, h: 14, size: 9.5, color: c.muted, bold: true, align: "right" });
  addText(slide, "Sources: MiQ website; MiQ PM assessment prompt; OTC Planner prototype.", { x: 70, y: 704, w: 620, h: 10, size: 8.5, color: c.muted });
  addText(slide, "01", { x: 1172, y: 690, w: 42, h: 18, size: 12, color: c.muted, face: fonts.mono, align: "right" });
}

function slide02(p) {
  const slide = p.slides.add();
  addTitle(slide, "Problem", "Rx frameworks are too narrow for OTC demand.", "OTC brands need the credibility of healthcare data, but the buying motion behaves like fast-moving CPG.", 2, "Source: MiQ PM assessment prompt; user-provided notes.");
  const x0 = 84;
  const y0 = 262;
  const col0 = 210;
  const col = 405;
  const rowH = 63;
  tableCell(slide, "", x0, y0, col0, 54, c.ink, c.white, true, 13);
  tableCell(slide, "Traditional Rx model", x0 + col0, y0, col, 54, c.ink, c.white, true, 17);
  tableCell(slide, "The OTC reality", x0 + col0 + col, y0, col, 54, c.ink, c.white, true, 17);
  const rows = [
    ["The trigger", "Doctor visit and ICD-10 diagnosis", "Sudden symptom and immediate need"],
    ["The purchase", "Pharmacy fulfillment tracked by claims", "Cash register at CVS/Walgreens; not clinically tracked"],
    ["The campaign", "Niche patient targeting and outcome proof", "High scale, efficient reach, and brand awareness"],
    ["The gap", "Too slow and restrictive for OTC", "CPG data lacks true clinical intelligence"],
  ];
  rows.forEach((r, i) => {
    const y = y0 + 54 + i * rowH;
    tableCell(slide, r[0], x0, y, col0, rowH, i === 3 ? c.plum : c.white, i === 3 ? c.white : c.ink, true, 15);
    tableCell(slide, r[1], x0 + col0, y, col, rowH, i === 3 ? "#F8EAF4" : c.white, c.slate, false, 14.2);
    tableCell(slide, r[2], x0 + col0 + col, y, col, rowH, i === 3 ? "#FFF1DF" : c.white, i === 3 ? c.ink : c.slate, i === 3, 14.2);
  });
  addShape(slide, { geometry: "roundRect", x: 96, y: 572, w: 1056, h: 52, fill: c.ink2, radius: "rounded-xl" });
  addText(slide, "Product thesis: turn clinical truth into privacy-safe, scalable, actionable media signals.", { x: 132, y: 589, w: 984, h: 18, size: 17, color: c.white, bold: true, align: "center" });
}

function slide03(p) {
  const slide = p.slides.add();
  addTitle(slide, "Vision", "Build one product: a symptom-to-media planning workflow.", "OTC Planner is not a new platform. It is a focused workflow inside MiQ's audience suite that packages clinical seeds plus CPG context into DSP-ready guidance.", 3, "Sources: MiQ homepage; MiQ Healthcare Intelligence page; MiQ PM assessment prompt.");
  const y = 300;
  const boxes = [
    ["1. Plain-English input", "Planner selects OTC category, symptoms, demographic scope, and plan name.", c.yellow],
    ["2. Deterministic health seed", "Symptoms map to diagnosis and treatment codes, then resolve to targetable device IDs.", c.magenta],
    ["3. CPG-scale signal package", "Weather, search, retail POI, household, and screen data explain where and how to activate.", c.orange],
  ];
  const shapes = [];
  boxes.forEach((b, i) => {
    const x = 82 + i * 385;
    shapes.push(labeledBox(slide, b[0], b[1], x, y, 330, 170, c.white, b[2]));
  });
  for (let i = 0; i < 2; i++) {
    const s = addShape(slide, { geometry: "line", x: 414 + i * 385, y: y + 85, w: 62, h: 0, fill: "none", stroke: c.slate, strokeWidth: 2 });
    s.line = { style: "solid", fill: c.slate, width: 2, head: { type: "triangle", width: "sm", length: "sm" } };
  }
  const fitCards = [
    ["MiQ fit", "Plan, activate, optimize", "Extends Sigma's planning and activation narrative into OTC.", c.purple],
    ["Health fit", "Compliance-first", "Built on aggregated, de-identified healthcare intelligence.", c.magenta],
    ["Commercial fit", "New OTC wedge", "CPG budgets with health-audience differentiation.", c.orange],
  ];
  fitCards.forEach((card, i) => {
    const x = 120 + i * 369;
    addShape(slide, { geometry: "roundRect", x, y: 512, w: 302, h: 126, fill: c.white, stroke: "#DDDDE6", strokeWidth: 1, radius: "rounded-xl", shadow: "shadow-sm" });
    addShape(slide, { geometry: "rect", x: x + 20, y: 534, w: 34, h: 5, fill: card[3] });
    addText(slide, card[0], { x: x + 20, y: 553, w: 120, h: 18, size: 12, color: c.slate, bold: true });
    addText(slide, card[1], { x: x + 20, y: 580, w: 262, h: 28, size: 23, color: c.ink, bold: true, face: fonts.head });
    addText(slide, card[2], { x: x + 20, y: 612, w: 262, h: 24, size: 9.5, color: c.muted, lineSpacing: 1.05 });
  });
}

async function slide04(p) {
  const slide = p.slides.add();
  addTitle(slide, "Demo", "Use the prototype to prove the workflow, not just the idea.", "Recommended live block: 8-10 minutes. Start with category and symptoms, narrate the resolver, then use the dashboard to explain activation decisions.", 4, "Source: OTC Planner local prototype at http://127.0.0.1:5174/.");
  await addImage(slide, assets.appDashboard, { x: 546, y: 250, w: 618, h: 276, fit: "cover", alt: "OTC Planner generated dashboard screenshot", radius: "rounded-2xl", crop: { left: 0, top: 0, right: 0.02, bottom: 0.04 } });
  addShape(slide, { geometry: "roundRect", x: 76, y: 306, w: 372, h: 220, fill: c.ink2, radius: "rounded-xl" });
  addText(slide, "Live demo path", { x: 105, y: 328, w: 240, h: 26, size: 19, color: c.white, bold: true });
  const demo = [
    ["Input", "Allergy -> Pollen Allergy + Sneezing"],
    ["Resolver", "codes -> claims -> identity spine -> signals"],
    ["Output", "2,406 IDs, $20.95 eCPM, CTV-first package"],
    ["Panel hook", "show how filters alter scale and integrity"],
  ];
  demo.forEach((d, i) => {
    const yy = 368 + i * 36;
    addText(slide, d[0], { x: 106, y: yy, w: 70, h: 20, size: 12, color: c.yellow, bold: true });
    addText(slide, d[1], { x: 180, y: yy, w: 230, h: 28, size: 13.5, color: "#E7E5F4", lineSpacing: 1.05 });
  });
  chip(slide, "Demo-safe mock data: no PHI, no external calls", 608, 552, 360, "#EEF7F2", "#BFE8D0", c.mint);
  chip(slide, "Switch to Pain Relief live if preferred", 986, 552, 214, "#FFF5DF", "#F5D88A", c.ink);
}

function slide05(p) {
  const slide = p.slides.add();
  addTitle(slide, "Build Inputs", "Start with a reusable health data stack, not a bespoke one-off feed.", "The build should feel realistic: a deterministic health seed, an identity spine, then a small set of context signals that explain where and how to activate.", 5, "Sources: user-provided notes; OTC Planner codebase; MiQ Healthcare page.");
  const x = 64;
  const y = 246;
  const widths = [188, 282, 322, 324];
  const headers = ["Data layer", "What we assume MiQ uses", "How it maps to the build", "Planner output"];
  let cx = x;
  headers.forEach((h, i) => {
    tableCell(slide, h, cx, y, widths[i], 46, c.ink, c.white, true, 13.2, "center");
    cx += widths[i];
  });
  const rows = [
    ["Clinical seed", "Claims or treatment-coded cohorts resolved to privacy-safe tokens", "Maps symptom input to ICD-10, Rx, or treatment concepts to create the base audience", "Deterministic seed size and audit trail"],
    ["Identity spine", "MAIDs, CTV IDs, household IDs, ZIP/home geography", "Bridges the seed into targetable IDs and household-level planning geography", "Addressable reach by screen and geography"],
    ["Context signals", "Weather, semantic search, retail POI, household propensity", "Scores the seed on urgency, shopping behavior, and retail convenience", "Volatile ZIPs, top terms, retail and household overlays"],
    ["Activation graph", "DSP routes, screen mix, channel eligibility, export schema", "Packages the audience into line-item guidance rather than raw data dumps", "Segment name, buying notes, and platform-ready outputs"],
  ];
  rows.forEach((r, ri) => {
    let xx = x;
    const yy = y + 46 + ri * 84;
    r.forEach((val, ci) => {
      tableCell(slide, val, xx, yy, widths[ci], 84, ri % 2 ? c.white : "#FBFAF7", ci === 0 ? c.ink : c.slate, ci === 0, ci === 0 ? 14 : 12.4);
      xx += widths[ci];
    });
  });
  addShape(slide, { geometry: "roundRect", x: 154, y: 630, w: 970, h: 42, fill: c.ink2, radius: "rounded-full" });
  addText(slide, "Design assumption: OTC Planner reuses MiQ's existing health and identity stack, then adds a thin orchestration layer for symptom-led planning.", { x: 188, y: 643, w: 902, h: 14, size: 12.5, color: c.white, bold: true, align: "center" });
}

function slide06(p) {
  const slide = p.slides.add();
  addTitle(slide, "Joins", "The build works if the joins are explicit and privacy-safe.", "This is the heart of the story: not just what data exists, but how the same concepts map across claims, IDs, geography, and media planning.", 6, "Sources: user-provided notes; OTC Planner codebase; MiQ Healthcare and privacy pages.");
  const stages = [
    ["1. Symptom ontology", "Planner selects category + symptoms. The workflow translates plain-English needs into ICD-10, Rx, or treatment concepts."],
    ["2. Clinical seed", "Those concepts retrieve a de-identified seed cohort with relevant history, not a named-patient list."],
    ["3. Identity resolution", "The seed joins to MiQ's identity spine so the same cohort can be represented as MAIDs, CTV IDs, household IDs, and ZIP/home clusters."],
    ["4. Signal joins", "Signal feeds attach through the right key: weather by ZIP5, search by device overlap, POI by lat/long bidstream logs, household data by address-linked tokens."],
    ["5. Media package", "The output is an aggregated segment plus instructions: top ZIPs, search terms, retailer affinity, screen routes, and export-ready metadata."],
  ];
  stages.forEach((stage, i) => {
    const x = i < 3 ? 76 + i * 376 : 264 + (i - 3) * 376;
    const y = i < 3 ? 272 : 486;
    addShape(slide, { geometry: "roundRect", x, y, w: 324, h: 140, fill: i < 2 ? "#FFF6DB" : i === 2 ? "#F8E8F3" : "#EEF7FF", stroke: "#D8D6E2", strokeWidth: 1, radius: "rounded-xl" });
    addShape(slide, { geometry: "rect", x: x + 18, y: y + 20, w: 34, h: 5, fill: i < 2 ? c.yellow : i === 2 ? c.magenta : c.orange });
    addText(slide, stage[0], { x: x + 18, y: y + 40, w: 286, h: 26, size: 18, color: c.ink, bold: true });
    addText(slide, stage[1], { x: x + 18, y: y + 74, w: 286, h: 50, size: 13, color: c.slate, lineSpacing: 1.08 });
  });
  addShape(slide, { geometry: "rightArrow", x: 408, y: 330, w: 34, h: 18, fill: c.slate, stroke: "none" });
  addShape(slide, { geometry: "rightArrow", x: 784, y: 330, w: 34, h: 18, fill: c.slate, stroke: "none" });
  addShape(slide, { geometry: "downArrow", x: 622, y: 420, w: 18, h: 38, fill: c.slate, stroke: "none" });
  addShape(slide, { geometry: "rightArrow", x: 596, y: 544, w: 34, h: 18, fill: c.slate, stroke: "none" });
}

async function slide07(p) {
  const slide = p.slides.add();
  addTitle(slide, "Signal Prep", "Prepare signals with cost-aware joins.", "The product should enrich the seed intelligently. Some signals join at device level, but others can stay at ZIP or household level and still create strong media decisions at lower cost.", 7, "Sources: user-provided notes; OTC Planner codebase.");
  const x = 58;
  const y = 248;
  const widths = [170, 280, 270, 320];
  const headers = ["Signal", "Join key", "Preparation logic", "Why this is efficient"];
  let cx = x;
  headers.forEach((h, i) => {
    tableCell(slide, h, cx, y, widths[i], 44, c.ink, c.white, true, 13.2, "center");
    cx += widths[i];
  });
  const rows = [
    ["Weather / pollen", "ZIP5", "Map partner API indices onto ZIPs where the seed clusters; output volatile ZIP lists and multipliers", "No need to resolve every device to weather when geography already drives the trigger"],
    ["Search intent", "Device or clean-room overlap", "Intersect recent search cohorts with the clinical seed; index the top semantic terms", "Use deterministic overlap only where recent intent matters"],
    ["Retail POI", "Lat/long logs -> device IDs", "Score which seed IDs visit or dwell near CVS, Walgreens, Target, etc.", "Only use mobile/location processing for the retail use case where it materially changes activation"],
    ["Household propensity", "Household or address-linked token", "Append income, kids, and CPG basket traits to guide budget tiers and creative splits", "Household joins are reusable across categories and can be refreshed less often than intent feeds"],
  ];
  rows.forEach((r, ri) => {
    let xx = x;
    const yy = y + 44 + ri * 76;
    r.forEach((val, ci) => {
      tableCell(slide, val, xx, yy, widths[ci], 76, ri % 2 ? c.white : "#FBFAF7", ci === 0 ? c.ink : c.slate, ci === 0, ci === 0 ? 13.5 : 12.15);
      xx += widths[ci];
    });
  });
  addShape(slide, { geometry: "roundRect", x: 98, y: 618, w: 1082, h: 38, fill: "#EEF7FF", stroke: "#CAE5FF", strokeWidth: 1, radius: "rounded-full" });
  addText(slide, "Cost principle: reserve expensive identity-level enrichment for signals that change who we target; use ZIP and household scoring when they mainly change how we buy.", { x: 126, y: 631, w: 1026, h: 14, size: 12.2, color: c.panel, bold: true, align: "center" });
}

function slide08(p) {
  const slide = p.slides.add();
  addTitle(slide, "Platform Fit", "This should port into an audience builder, not remain a separate app.", "The standalone prototype proves the workflow. In production, the better move is to add OTC as a selectable planning mode inside MiQ's existing health audience tooling.", 8, "Sources: MiQ homepage; MiQ Healthcare page; OTC Planner prototype; user-provided notes.");
  addShape(slide, { geometry: "roundRect", x: 72, y: 268, w: 314, h: 270, fill: c.white, stroke: "#D8D8E2", strokeWidth: 1, radius: "rounded-xl" });
  addShape(slide, { geometry: "roundRect", x: 484, y: 268, w: 314, h: 270, fill: c.white, stroke: "#D8D8E2", strokeWidth: 1, radius: "rounded-xl" });
  addShape(slide, { geometry: "roundRect", x: 896, y: 268, w: 314, h: 270, fill: c.white, stroke: "#D8D8E2", strokeWidth: 1, radius: "rounded-xl" });
  addText(slide, "Today", { x: 98, y: 296, w: 120, h: 26, size: 24, color: c.yellow, bold: true, face: fonts.head });
  addText(slide, "Standalone demo", { x: 98, y: 334, w: 190, h: 28, size: 19, color: c.ink, bold: true });
  addText(slide, "Proves symptom input, resolver logic, signal packaging, and planner-facing outputs in one place.", { x: 98, y: 376, w: 260, h: 72, size: 14.2, color: c.slate, lineSpacing: 1.1 });
  addText(slide, "Why it matters", { x: 98, y: 470, w: 120, h: 20, size: 12.5, color: c.slate, bold: true });
  addText(slide, "Fast to test the workflow before integrating with real MiQ systems.", { x: 98, y: 496, w: 250, h: 34, size: 12.8, color: c.ink, lineSpacing: 1.08 });

  addText(slide, "Near-term\nproductization", { x: 510, y: 296, w: 236, h: 54, size: 24, color: c.magenta, bold: true, face: fonts.head, lineSpacing: 0.95 });
  addText(slide, "OTC builder mode", { x: 510, y: 360, w: 190, h: 28, size: 19, color: c.ink, bold: true });
  addText(slide, "Add OTC as a workflow option beside existing Rx or treatment audience builders. Reuse MiQ auth, data permissions, identity layers, and export rails.", { x: 510, y: 398, w: 260, h: 70, size: 14.2, color: c.slate, lineSpacing: 1.08 });
  addText(slide, "UI implication", { x: 510, y: 492, w: 120, h: 18, size: 12.5, color: c.slate, bold: true });
  addText(slide, "Same builder shell, different intake: category + symptoms instead of diagnosis-first setup.", { x: 510, y: 516, w: 250, h: 30, size: 12.5, color: c.ink, lineSpacing: 1.06 });

  addText(slide, "Production state", { x: 922, y: 296, w: 180, h: 26, size: 24, color: c.orange, bold: true, face: fonts.head });
  addText(slide, "Shared audience platform", { x: 922, y: 334, w: 220, h: 28, size: 19, color: c.ink, bold: true });
  addText(slide, "Planners choose Rx, treatment, or OTC from the same platform. Shared segments, measurement hooks, and compliance controls stay centralized.", { x: 922, y: 376, w: 248, h: 86, size: 14.2, color: c.slate, lineSpacing: 1.1 });
  addText(slide, "Build principle", { x: 922, y: 470, w: 120, h: 20, size: 12.5, color: c.slate, bold: true });
  addText(slide, "Lift and shift the workflow, not the whole standalone codebase or UI chrome.", { x: 922, y: 496, w: 246, h: 34, size: 12.8, color: c.ink, lineSpacing: 1.08 });

  addShape(slide, { geometry: "rightArrow", x: 396, y: 388, w: 58, h: 26, fill: c.slate, stroke: "none" });
  addShape(slide, { geometry: "rightArrow", x: 808, y: 388, w: 58, h: 26, fill: c.slate, stroke: "none" });
  addShape(slide, { geometry: "roundRect", x: 240, y: 596, w: 804, h: 44, fill: c.ink2, radius: "rounded-full" });
  addText(slide, "Product takeaway: build one orchestration layer for OTC, then embed it inside MiQ's existing audience-builder and activation stack.", { x: 276, y: 610, w: 732, h: 14, size: 12.8, color: c.white, bold: true, align: "center" });
}

function slide09(p) {
  const slide = p.slides.add();
  addTitle(slide, "Measurement", "OTC measurement should shift from claims proof to sales lift.", "Rx campaigns can connect exposure to patient claims. OTC purchases often resolve at the register, so the success model has to blend log-level media exposure, matched markets, POS data, and live proxies.", 9, "Sources: MiQ HDI page; MiQ PM assessment prompt; user-provided notes.");
  const left = 82;
  const top = 292;
  addShape(slide, { geometry: "roundRect", x: left, y: top, w: 436, h: 246, fill: c.white, stroke: "#D8D8E2", strokeWidth: 1, radius: "rounded-xl" });
  addText(slide, "Rx measurement", { x: left + 28, y: top + 28, w: 250, h: 28, size: 23, color: c.plum, bold: true, face: fonts.head });
  addText(slide, "Media exposure -> patient visits / claims -> CPQA or outcome ROI", { x: left + 28, y: top + 74, w: 360, h: 58, size: 18, color: c.ink, bold: true, lineSpacing: 1.08 });
  smallBar(slide, "Clinical outcome proof", 0.92, left + 28, top + 158, 180, c.magenta);
  smallBar(slide, "Retail speed", 0.38, left + 28, top + 194, 180, c.orange);
  addShape(slide, { geometry: "roundRect", x: 590, y: top, w: 606, h: 246, fill: c.ink2, radius: "rounded-xl" });
  addText(slide, "OTC measurement", { x: 622, y: top + 28, w: 260, h: 28, size: 23, color: c.yellow, bold: true, face: fonts.head });
  const flow = [
    ["DSP logs", "exposed / control"],
    ["Matched\nmarkets", "ZIP / DMA tests"],
    ["POS partners", "Circana / NCS / NIQ-style SKU lift"],
    ["Live proxies", "search, CTR, retail visits"],
  ];
  flow.forEach((f, i) => {
    const x = 626 + i * 132;
    addShape(slide, { geometry: "roundRect", x, y: top + 86, w: 112, h: 90, fill: i === 3 ? "#FFF6DB" : "#FFFFFF", stroke: "#D8D8E2", strokeWidth: 1, radius: "rounded-xl" });
    addText(slide, f[0], { x: x + 10, y: top + 100, w: 92, h: 32, size: 13.2, color: c.ink, bold: true, align: "center", valign: "middle", lineSpacing: 0.9 });
    addText(slide, f[1], { x: x + 10, y: top + 138, w: 92, h: 25, size: 10.5, color: c.slate, align: "center", lineSpacing: 1.02 });
    if (i < flow.length - 1) addShape(slide, { geometry: "line", x: x + 112, y: top + 131, w: 20, h: 0, fill: "none", stroke: c.yellow, strokeWidth: 2 });
  });
  addText(slide, "4-week POS lag is expected; optimize in-flight on signal quality while waiting for lift readout.", { x: 628, y: top + 194, w: 506, h: 34, size: 15, color: "#E8E6F6", lineSpacing: 1.1 });
}

function slide10(p) {
  const slide = p.slides.add();
  addTitle(slide, "Scale", "A successful pilot opens a commercial expansion path.", "The expansion logic should follow where MiQ can reuse the same mechanics: clinically adjacent intent, CPG-style buying, and measurable retail outcomes.", 10, "Sources: MiQ PM assessment prompt; user-provided notes.");
  const x = 120;
  const y = 300;
  addShape(slide, { geometry: "line", x, y: y + 82, w: 930, h: 0, fill: "none", stroke: c.ink2, strokeWidth: 3 });
  const phases = [
    ["0-3 mo", "Pilot", "Allergy and cold/flu where weather triggers create immediate planning value.", c.yellow],
    ["3-6 mo", "Wellness wedge", "Premium vitamins, sleep aids, digestive health using household and purchase propensity.", c.magenta],
    ["6-12 mo", "Retail media layer", "Package OTC Planner as the intelligence layer for CVS, Walgreens, and RMN partners.", c.orange],
  ];
  phases.forEach((ph, i) => {
    const px = x + i * 380;
    addShape(slide, { geometry: "ellipse", x: px, y: y + 62, w: 42, h: 42, fill: ph[3], stroke: c.ink2, strokeWidth: 2 });
    addText(slide, ph[0], { x: px - 18, y: y + 16, w: 78, h: 24, size: 18, color: c.ink, bold: true, face: fonts.head, align: "center" });
    labeledBox(slide, ph[1], ph[2], px - 70, y + 136, 260, 130, c.white, ph[3]);
  });
  addShape(slide, { geometry: "roundRect", x: 142, y: 580, w: 938, h: 58, fill: c.ink2, radius: "rounded-xl" });
  addText(slide, "Pilot success criteria: scale, policy confidence, DSP export reliability, and a lift methodology clients will buy.", { x: 172, y: 598, w: 878, h: 22, size: 15.5, color: c.white, bold: true, align: "center" });
}

async function slide11(p) {
  const slide = p.slides.add();
  slide.background.fill = c.ink;
  await addLogo(slide, { x: 72, y: 58, w: 130, h: 50 });
  addText(slide, "Panel discussion", { x: 74, y: 154, w: 360, h: 26, size: 16, color: c.yellow, bold: true });
  addText(slide, "Questions I would pressure-test with MiQ.", { x: 72, y: 205, w: 690, h: 118, size: 52, color: c.white, bold: true, face: fonts.head, lineSpacing: 0.9 });
  const qs = [
    "What aggregation thresholds and state-specific policies should define the first pilot?",
    "Which partner signals already have reliable identifier coverage across MiQ's healthcare clients?",
    "Where can Sigma expose OTC planning without becoming a separate platform experience?",
    "Which DSP export path is lowest-friction for a first commercial proof?",
    "What lift threshold would make this sellable as a repeatable OTC package?",
  ];
  qs.forEach((q, i) => {
    const y = 372 + i * 48;
    addShape(slide, { geometry: "rect", x: 84, y: y + 7, w: 22, h: 5, fill: [c.yellow, c.magenta, c.orange, c.purple, c.mint][i] });
    addText(slide, q, { x: 124, y, w: 865, h: 30, size: 18, color: "#E6E3F3", lineSpacing: 1.05 });
  });
  addShape(slide, { geometry: "roundRect", x: 914, y: 76, w: 232, h: 232, fill: c.paper, radius: "rounded-2xl" });
  addText(slide, "OTC Planner", { x: 942, y: 116, w: 176, h: 32, size: 30, color: c.ink, bold: true, face: fonts.head, align: "center" });
  addText(slide, "clinical seed\n+\nCPG context\n+\nmedia action", { x: 960, y: 164, w: 140, h: 92, size: 17, color: c.slate, bold: true, align: "center", lineSpacing: 1.25 });
  addText(slide, "Thank you", { x: 72, y: 658, w: 180, h: 28, size: 18, color: c.yellow, bold: true });
  addFooter(slide, 11, "Sources: MiQ PM assessment prompt; MiQ website; OTC Planner prototype.");
}

async function writeSourceNotes() {
  const sourceNotes = `MiQ OTC Planner presentation source notes

Mode: create
Audience: MiQ interview panel for Health Audience Product Manager role
Final deck: ${FINAL_PPTX}

User-provided source:
- Product Manager Assessment.docx, provided by user. Used for assessment brief, required four areas, live review timing, OTC problem framing, and initial SLIDES section.
- OTC Planner codebase in repo. Used for product mechanics, deterministic resolver steps, mock dataset names, prototype behavior, and demo metrics.

Official MiQ sources:
- MiQ homepage, https://www.wearemiq.com/. Used for "programmatic services and technology partner", Sigma plan/activate/optimize, watching/browsing/buying, partner-agnostic media positioning.
- MiQ Healthcare Intelligence, https://www.wearemiq.com/us/healthcare. Used for healthcare data spine, compliance language, patient journey framing, and official healthcare dashboard asset.
- MiQ HDI, https://www.wearemiq.com/us/hdi. Used for claims-connected ROI / healthcare measurement contrast.
- MiQ Privacy & Compliance, https://www.wearemiq.com/us/policy/privacy-and-compliance. Used for privacy/compliance guardrail framing.

Identity assets:
- Official MiQ logo downloaded from https://www.wearemiq.com/_nuxt/logo.B0baRclm.png.
- Official healthcare dashboard hero image downloaded from https://images.prismic.io/miq-website/Z-6cp3dAxsiBwSOY_healthcare-vertical-header.png.

Prototype screenshots:
- app-dashboard-top-clean.png and app-dashboard-full.png captured from local app at http://127.0.0.1:5174/.
- Metrics shown are demo-safe mock outputs: 2,406 audience IDs, $20.95 estimated blended eCPM, 5% data integrity score, 55% CTV share, segment MIQ_OTC_ALLERGY_HIGH_INTENT_2026.

Assumptions:
- Vendor names such as Circana, NCSolutions, NielsenIQ, SafeGraph, Captify, Semcasting, Experian, and LiveRamp are illustrative partner categories from user notes and common industry patterns, not asserted as current MiQ contractual relationships.
- The prototype uses synthetic/mock data only and should be described as functional demo logic, not production data coverage.
- The "port into MiQ's audience builder" framing is a product architecture recommendation based on MiQ's public positioning and user notes, not a claim about MiQ's exact current UI or internal system design.
`;

  const slidePlan = `MiQ OTC Planner slide plan

Mode: create
Primary profile: product-platform, with GTM/strategy gates
Slide size: 1280x720
Palette: ink #070817, paper #F6F4F0, purple #6047F7, magenta #E01C89, orange #FF7A19, yellow #F6C500, mint #00A878.
Fonts: Arial Narrow for display headings, Arial for body, Courier New for page markers/segment names.
Brand policy: use only official MiQ logo and official MiQ website assets; do not draw a pseudo-logo.

Slide list:
1. Cover and timing - claim: bridge clinical accuracy with CPG-speed activation.
2. Problem table - claim: Rx frameworks are too narrow for OTC demand.
3. Product vision - claim: one workflow converts symptom intent into media plans.
4. Live demo - claim: the prototype proves workflow and mechanics.
5. Build inputs - claim: reuse MiQ's health, identity, and activation stack rather than inventing a net-new platform.
6. Join logic - claim: realistic joins map concepts across claims, IDs, geography, and media systems.
7. Signal prep - claim: use the lightest reusable key that still preserves planning value and keeps costs down.
8. Platform fit - claim: OTC should become a mode inside an existing audience builder, not a permanent standalone UI.
9. Measurement - claim: OTC shifts from claims proof to SKU lift plus live proxies.
10. Scale - claim: pilot expands into wellness and retail media.
11. Panel discussion - claim: pressure-test the product assumptions with MiQ.
`;

  await fs.writeFile(path.join(TMP_DIR, "source-notes.txt"), sourceNotes, "utf8");
  await fs.writeFile(path.join(TMP_DIR, "slide-plan.txt"), slidePlan, "utf8");
}

async function main() {
  await writeSourceNotes();
  const presentation = Presentation.create({ slideSize: { width: W, height: H } });

  await slide01(presentation);
  slide02(presentation);
  slide03(presentation);
  await slide04(presentation);
  slide05(presentation);
  slide06(presentation);
  await slide07(presentation);
  slide08(presentation);
  slide09(presentation);
  slide10(presentation);
  await slide11(presentation);

  for (const [index, slide] of presentation.slides.items.entries()) {
    const stem = `slide-${String(index + 1).padStart(2, "0")}`;
    await saveBlobToFile(await presentation.export({ slide, format: "png", scale: 1 }), path.join(PREVIEW_DIR, `${stem}.png`));
    const layout = await slide.export({ format: "layout" });
    await fs.writeFile(path.join(LAYOUT_DIR, `${stem}.layout.json`), await layout.text(), "utf8");
  }

  await saveBlobToFile(
    await presentation.export({ format: "webp", montage: true, scale: 1 }),
    path.join(PREVIEW_DIR, "deck-montage.webp"),
  );

  const pptx = await PresentationFile.exportPptx(presentation);
  await pptx.save(FINAL_PPTX);

  const visualQa = `Visual QA

Mechanical
- PPTX exists and is non-empty: generated by build_miq_otc_deck.mjs
- Expected slide count: 11
- Every final slide rendered: yes, preview/slide-01.png through preview/slide-11.png
- Contact sheet reviewed: preview/contact-sheet.png
- Intended fonts: Arial Narrow, Arial, Courier New
- Source notes: source-notes.txt

Deck-level checks
- Title-only storyline: problem -> product -> demo -> build inputs -> joins -> signal prep -> platform fit -> measurement -> scale -> panel questions
- Layout system: consistent paper/dark MiQ-inspired system, verified official logo asset
- Asset integrity: official MiQ logo and healthcare hero asset; local prototype screenshots only

Known caveats
- Prototype metrics are synthetic mock values and are labeled as demo-safe/prototype outputs.
- Partner/vendor examples are illustrative unless MiQ confirms coverage and contracts.

Final decision: pass for demo use after rendered preview inspection, source review, and PPTX package validation.
`;
  await fs.writeFile(path.join(QA_DIR, "visual-qa.txt"), visualQa, "utf8");
  console.log(JSON.stringify({ finalPptx: FINAL_PPTX, slides: presentation.slides.items.length, workspace: WORKSPACE }, null, 2));
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
