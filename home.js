/* ThaOCR — Home (#/home): the landing page. A real screenshot, what the app does, what this device can run (filled in
   live from ocr/device.js and the manifest) and common questions. "Try a sample page" reads a made-up page for real.
   Opening it downloads nothing: the device check reads the manifest and the Cache API only. The models load when the
   visitor scans or presses "Try a sample page" (the demo runs the normal job, so the first scan's download card shows).
   Loaded before app.js; everything from app.js is used inside functions only. Every top-level name starts with home / HOME_. */
"use strict";

const HOME_ICONS = {
  'home': '<path d="M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z"/>',
  'lock': '<path d="M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z"/>',
  'gift': '<path d="M216,72H180.92c.39-.33.79-.65,1.17-1A29.53,29.53,0,0,0,192,49.57,32.62,32.62,0,0,0,158.44,16,29.53,29.53,0,0,0,137,25.91a54.94,54.94,0,0,0-9,14.48,54.94,54.94,0,0,0-9-14.48A29.53,29.53,0,0,0,97.56,16,32.62,32.62,0,0,0,64,49.57,29.53,29.53,0,0,0,73.91,71c.38.33.78.65,1.17,1H40A16,16,0,0,0,24,88v32a16,16,0,0,0,16,16v64a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V136a16,16,0,0,0,16-16V88A16,16,0,0,0,216,72ZM149,36.51a13.69,13.69,0,0,1,10-4.5h.49A16.62,16.62,0,0,1,176,49.08a13.69,13.69,0,0,1-4.5,10c-9.49,8.4-25.24,11.36-35,12.4C137.7,60.89,141,45.5,149,36.51Zm-64.09.36A16.63,16.63,0,0,1,96.59,32h.49a13.69,13.69,0,0,1,10,4.5c8.39,9.48,11.35,25.2,12.39,34.92-9.72-1-25.44-4-34.92-12.39a13.69,13.69,0,0,1-4.5-10A16.6,16.6,0,0,1,84.87,36.87ZM40,88h80v32H40Zm16,48h64v64H56Zm144,64H136V136h64Zm16-80H136V88h80v32Z"/>',
  'wifi-off': '<path d="M213.92,210.62a8,8,0,1,1-11.84,10.76l-52-57.15a60,60,0,0,0-57.41,7.24,8,8,0,1,1-9.42-12.93A75.43,75.43,0,0,1,128,144c1.28,0,2.55,0,3.82.1L104.9,114.49A108,108,0,0,0,61,135.31,8,8,0,0,1,49.73,134,8,8,0,0,1,51,122.77a124.27,124.27,0,0,1,41.71-21.66L69.37,75.4a155.43,155.43,0,0,0-40.29,24A8,8,0,0,1,18.92,87,171.87,171.87,0,0,1,58,62.86L42.08,45.38A8,8,0,1,1,53.92,34.62ZM128,192a12,12,0,1,0,12,12A12,12,0,0,0,128,192ZM237.08,87A172.3,172.3,0,0,0,106,49.4a8,8,0,1,0,2,15.87A158.33,158.33,0,0,1,128,64a156.25,156.25,0,0,1,98.92,35.37A8,8,0,0,0,237.08,87ZM195,135.31a8,8,0,0,0,11.24-1.3,8,8,0,0,0-1.3-11.24,124.25,124.25,0,0,0-51.73-24.2A8,8,0,1,0,150,114.24,108.12,108.12,0,0,1,195,135.31Z"/>',
  'stamp': '<path d="M224,224a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,224Zm0-80v40a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V144a16,16,0,0,1,16-16h56.43L88.72,54.71A32,32,0,0,1,120,16h16a32,32,0,0,1,31.29,38.71L151.57,128H208A16,16,0,0,1,224,144ZM120.79,128h14.42l16.43-76.65A16,16,0,0,0,136,32H120a16,16,0,0,0-15.65,19.35ZM208,184V144H48v40H208Z"/>',
  'table': '<path d="M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM40,112H80v32H40Zm56,0H216v32H96ZM216,64V96H40V64ZM40,160H80v32H40Zm176,32H96V160H216v32Z"/>',
};

/* The demo page: made up for the demo (a community library notice, no names). Drawn on a canvas with the bundled Khmer
   fonts, so the same picture is shown and, on request, read for real. "|" marks where a line may break. */
const HOME_DEMO_TEXT = {
  title: "សេចក្តីជូនដំណឹង",
  sub: "ម៉ោងបើកថ្មីរបស់បណ្ណាល័យសហគមន៍",
  para: "ចាប់ពី|ខែ|ក្រោយ |បណ្ណាល័យ|សហគមន៍|នឹង|បើក|ទ្វារ|យូរ|ជាង|មុន |ដើម្បី|ឱ្យ|សិស្ស |និង|អ្នក|ភូមិ|អាច|មក|អាន|សៀវភៅ |ខ្ចី|សៀវភៅ |និង|ប្រើ|កុំព្យូទ័រ|បាន|ស្រួល។ |សេវា|ទាំងអស់|គឺ|ឥតគិតថ្លៃ។",
  rows: [["ថ្ងៃ", "ម៉ោងបើក"], ["ថ្ងៃច័ន្ទ - ថ្ងៃសុក្រ", "៧:០០ - ១៧:០០"], ["ថ្ងៃសៅរ៍", "៨:០០ - ១២:០០"], ["ថ្ងៃអាទិត្យ", "បិទ"]],
  listHead: "សូមចងចាំ៖",
  items: ["សូមរក្សាភាពស្ងាត់ស្ងៀមក្នុងបន្ទប់អាន", "សៀវភៅខ្ចីអាចយកទៅផ្ទះបាន ៧ ថ្ងៃ", "សូមកុំញ៉ាំអាហារក្នុងបណ្ណាល័យ"],
  en: "Free entry · Everyone is welcome",
  end: "សូមអរគុណ!",
  foot: "ទំព័រគំរូសម្រាប់សាកល្បង ThaOCR",
};
const HOME_DEMO = {p: null, url: "", blob: null};
let HOME_TOK = 0, HOME_DC = null;

const homeReduced = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
/** the visitor chose to go on from Home: the welcome notice has been read (it says what Home says) */
function homeAccept() { if (!store.settings.noticeSeen) { store.settings.noticeSeen = true; store.save(); } }
/** one device check at a time (the boot runs one too) */
function homeDeviceReady() { if (DEVICE && RECO) return Promise.resolve(); return HOME_DC || (HOME_DC = deviceCheck().finally(() => { HOME_DC = null; })); }

const HOME_FAQ = [
  ["Are my files uploaded?", "No. The reading happens inside your browser, so photos and documents are never sent to us or to anyone else."],
  ["Do I need an account or pay anything?", "No. There is no sign up, no payment and no subscription."],
  ["Which languages does it read?", "Khmer and English, including both on one page, with Khmer numbers."],
  ["Which files can I open?", "Photos, scans and PDFs. A PDF that already contains text is read exactly, without OCR."],
  ["Does it work without internet?", "After the first download the reading models stay on your device. With ThaOCR already open you can scan with Wi‑Fi off. Opening the site itself still needs a connection."],
  ["How big is the first download?", "It depends on your device. The models download once, then stay in this browser.", "h_lim_dl"],
  ["Can it read handwriting or text under a stamp?", "Partly. Expect more mistakes there. Lines it is unsure about are highlighted so you can check them, and red stamps are not yet lifted off the text."],
  ["What kind of photo works best?", "A flat page in good light that fills the picture. Blurry, dark or bent pages lose the small Khmer marks."],
  ["Where are my documents saved?", "In this browser, on this device. Clearing browser data deletes them, so export what you want to keep."],
];
const HOME_TAGLINE = ["Your documents are read on your device.", "Nothing is uploaded. No account needed."];

function renderHome() {
  Object.assign(ICONS, HOME_ICONS);
  const tok = ++HOME_TOK;
  const benefit = (t, p) => `<li><h3 class="title-1">${t}</h3><p>${p}</p></li>`;
  const scanBtn = `<a class="btn p lg" href="#/scan" data-go>${icon("scan")}Scan a document</a>`;
  const shot = theme => `<img class="h-shot-${theme}" src="assets/review-${theme}.jpg" width="2096" height="1536" alt="ThaOCR showing a Khmer notice: the photo on the left, the same page as editable text on the right">`;

  view.innerHTML = `<div class="home">
  <section class="h-hero" aria-labelledby="h_title">
   <h1 id="h_title" class="h-title">Turn photos and scans<br> into text you can edit</h1>
   <p class="h-km" lang="km">បម្លែងរូបថត និងឯកសារស្កេន<br class="h-ph"> ទៅជាអក្សរដែលអាចកែបាន</p>
   <p class="h-lead">ThaOCR reads Khmer and English from a photo, scan or PDF,<br> then gives you text to correct, copy and save.</p>
   <div class="h-cta">${scanBtn}<button class="btn lg ghost" type="button" id="h_demo_run">Try a sample page</button></div>
   <p class="h-proof">Free. No account. Your files never leave this device.</p>
   <p class="h-proof" id="h_demo_note" aria-live="polite"></p>
  </section>

  <figure class="h-shot">
   <div class="h-winbar" aria-hidden="true"><span class="h-lights"><i></i><i></i><i></i></span>${icon("arrow-left")}${icon("arrow-right", "off")}${icon("refresh")}</div>
   ${shot("light")}${shot("dark")}</figure>

  <section class="h-sec" aria-labelledby="h_can_t">
   <h2 id="h_can_t" class="h-h2">Khmer stays Khmer,<br> and tables stay tables</h2>
   <ul class="h-benefits">
    ${benefit("Text you can edit", "A photo of a printed letter becomes words you can correct, copy and search.")}
    ${benefit("Made for Khmer", "Subscripts, vowels, Khmer numbers and English are read on the same page.")}
    ${benefit("The layout comes with it", "Titles, lists and tables keep their shape, so you do not rebuild them by hand.")}
    ${benefit("Word, PDF or plain text", "Keep working in Word, share a searchable PDF or paste the text into a message.")}
    ${benefit("Private by design", "The page is read inside your browser, so sensitive papers stay with you.")}
   </ul>
   <p class="h-also">You can also <a class="lnk" href="#/pdf" data-go>merge, reorder and split PDF pages</a>, or copy just one boxed part of a page.</p>
  </section>

  <section class="h-tagwrap" aria-label="Privacy">
   <p class="h-tag" id="h_tag">${HOME_TAGLINE.map(l => l.split(" ").map(w => `<span>${w}</span>`).join(" ")).join("<br> ")}</p>
  </section>

  <section class="h-sec" aria-labelledby="h_how_t">
   <h2 id="h_how_t" class="h-h2">Three steps from paper to Word</h2>
   <ol class="h-steps">
    <li><span class="n" aria-hidden="true">1</span><h3 class="title-1">Add a page</h3><p>Choose a photo, a scan or a PDF, or use your camera.</p></li>
    <li><span class="n" aria-hidden="true">2</span><h3 class="title-1">ThaOCR reads it</h3><p>On your device. The first time, it downloads its reading models once.</p></li>
    <li><span class="n" aria-hidden="true">3</span><h3 class="title-1">Check and save</h3><p>Fix what it got wrong, then save as Word, PDF or text.</p></li>
   </ol>
  </section>

  <section class="h-sec h-narrow" id="h_device" aria-labelledby="h_dev_t">
   <h2 id="h_dev_t" class="h-h2">What your device will download</h2>
   <div class="h-dev" id="h_dev" aria-busy="true">${skel(["48%"], 24)}${skel(["80%"])}${skel(["100%"], 64)}</div>
  </section>

  <section class="h-sec h-narrow" aria-labelledby="h_faq_t">
   <h2 id="h_faq_t" class="h-h2">Before you scan your first page</h2>
   <div class="h-faq">${HOME_FAQ.map(([q, a, id]) => `<details><summary><span>${q}</span>${icon("chevron-down", "s")}</summary><p${id ? ` id="${id}"` : ""}>${a}</p></details>`).join("")}</div>
  </section>

  <section class="h-end-cta" aria-labelledby="h_end_t">
   <h2 id="h_end_t" class="h-h2">Try it on a page from your desk</h2>
   <p>Start with a photo from your phone or any PDF. It costs nothing.</p>
   <div class="h-cta">${scanBtn}</div>
  </section>
 </div>`;

  document.querySelectorAll("#view [data-go], #lhead [data-go], #lmenu [data-go], .lfoot [data-go]").forEach(a => a.addEventListener("click", homeAccept));   // before the page changes: Scan then warms up the models (the same listener is added once)
  // leaving Home any other way (sidebar, back) also counts: Home says everything the welcome notice says
  if (!store.settings.noticeSeen && !renderHome.leave) { renderHome.leave = () => { if ((location.hash.split("/")[1] || "") !== "home") { homeAccept(); window.removeEventListener("hashchange", renderHome.leave); renderHome.leave = null; } };
    window.addEventListener("hashchange", renderHome.leave); }
  $("#h_demo_run").onclick = homeRunDemo;
  homeTagline();
  homeFillDevice(tok);
}

/** the tagline fills in word by word, in reading order, as it crosses the lower part of the screen */
function homeTagline() {
  if (homeTagline.off) homeTagline.off();
  const el = $("#h_tag"), words = [...el.querySelectorAll("span")];
  if (homeReduced()) { words.forEach(w => w.classList.add("on")); return; }
  let raf = 0, done = 0;
  const paint = () => { raf = 0; if (!el.isConnected) return off();
    const p = (window.innerHeight * 0.85 - el.getBoundingClientRect().top) / (window.innerHeight * 0.4);
    const n = Math.max(done, Math.min(words.length, Math.round(p * words.length)));
    while (done < n) words[done++].classList.add("on");
    if (done === words.length) off(); };
  const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
  const off = () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  homeTagline.off = off;
  window.addEventListener("scroll", on, {passive: true}); window.addEventListener("resize", on); on();
}

/* ---------------------------------------------------------------- the demo page (canvas -> JPEG) */
async function homeDemoFonts() {
  const faces = [["ThaDemo Muol", "KhmerOSmuollight.ttf", "400"], ["ThaDemo", "KhmerOSbattambang.ttf", "400"], ["ThaDemo", "Battambang-Bold.ttf", "700"]];
  await Promise.all(faces.map(async ([fam, file, weight]) => { const f = new FontFace(fam, `url("fonts/${file}")`, {weight}); await f.load(); document.fonts.add(f); }));
}
function homeRng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** the sample page, drawn once per tab: {url, blob, w, h}. Looks like a photo of a print: cream paper, soft light,
    a slight tilt, grain and a little blur, but clean enough to read well. */
function homeDemoImage() {
  if (HOME_DEMO.p) return HOME_DEMO.p;
  HOME_DEMO.p = (async () => {
    await homeDemoFonts();
    await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));   // after the page has painted
    const D = HOME_DEMO_TEXT, W = 1200, H = 1500, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    x.fillStyle = "#f4f1e9"; x.fillRect(0, 0, W, H);
    const g = x.createRadialGradient(W * 0.42, H * 0.38, H * 0.15, W * 0.5, H * 0.5, H * 0.8); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(105,90,64,.17)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, H / 2); x.rotate(-0.0045); x.translate(-W / 2, -H / 2);
    const ink = "rgba(26,26,28,.93)", L = 120, R = 1080, F = (px, w = 400, fam = '"ThaDemo"') => `${w} ${px}px ${fam}`;
    x.fillStyle = ink; x.strokeStyle = ink; x.textBaseline = "alphabetic";
    const center = (t, y, f) => { x.font = f; x.textAlign = "center"; x.fillText(t, W / 2, y); x.textAlign = "left"; };
    center(D.title, 160, F(48, 400, '"ThaDemo Muol"'));
    center(D.sub, 232, F(34, 700));
    x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2 - 80, 268); x.lineTo(W / 2 + 80, 268); x.stroke();
    // paragraph: wrapped at the marked word breaks, first-line indent
    x.font = F(31); let y = 344, line = "", indent = 60;
    for (const w of D.para.split("|")) { if (line && x.measureText(line + w).width > R - L - indent) { x.fillText(line.trimEnd(), L + indent, y); y += 56; line = ""; indent = 0; } line += w; }
    x.fillText(line, L + indent, y);
    // table with ruling lines
    const top = y + 54, rh = 62, cx = 560, n = D.rows.length;
    x.fillStyle = "rgba(0,0,0,.05)"; x.fillRect(L, top, R - L, rh); x.fillStyle = ink;
    D.rows.forEach((r, i) => { x.font = F(30, i ? 400 : 700); x.fillText(r[0], L + 22, top + i * rh + 42); x.fillText(r[1], cx + 22, top + i * rh + 42); });
    x.lineWidth = 2;
    for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(L, top + i * rh); x.lineTo(R, top + i * rh); x.stroke(); }
    for (const xx of [L, cx, R]) { x.beginPath(); x.moveTo(xx, top); x.lineTo(xx, top + n * rh); x.stroke(); }
    // list
    y = top + n * rh + 78; x.font = F(31, 700); x.fillText(D.listHead, L, y); y += 58; x.font = F(31);
    for (const it of D.items) { x.fillText("-", L + 26, y); x.fillText(it, L + 60, y); y += 56; }
    y += 34; x.font = '30px "Liberation Serif", Georgia, "Times New Roman", serif'; x.fillText(D.en, L, y);
    y += 92; x.font = F(31, 700); x.textAlign = "right"; x.fillText(D.end, R, y); x.textAlign = "left";
    x.fillStyle = "rgba(26,26,28,.6)"; center(D.foot, H - 64, F(22));
    x.restore();
    // grain and dust
    const rnd = homeRng(7);
    for (let i = 0; i < 16000; i++) { const a = rnd() * 0.1, big = rnd() < 0.04; x.fillStyle = rnd() < 0.55 ? `rgba(70,58,40,${a})` : `rgba(255,255,255,${a * 1.4})`; x.fillRect(rnd() * W, rnd() * H, big ? 2 : 1, big ? 2 : 1); }
    // a slight blur, like a phone camera (browsers without canvas filters copy it as it is)
    const c2 = document.createElement("canvas"); c2.width = W; c2.height = H; const x2 = c2.getContext("2d"); x2.filter = "blur(0.55px)"; x2.drawImage(c, 0, 0);
    const blob = await new Promise((res, rej) => c2.toBlob(b => b ? res(b) : rej(new Error("toBlob failed")), "image/jpeg", 0.9));
    HOME_DEMO.blob = blob; HOME_DEMO.url = URL.createObjectURL(blob);
    return {url: HOME_DEMO.url, blob, w: W, h: H};
  })().catch(e => { HOME_DEMO.p = null; throw e; });
  return HOME_DEMO.p;
}
/** "Read this page for real": the sample goes through the normal scan (download card on the first time, then the review page) */
async function homeRunDemo() {
  if (ocrBusy()) { busyToast(); return; }
  const btn = $("#h_demo_run"); if (btn) btn.disabled = true;
  try {
    const img = await homeDemoImage(); homeAccept();
    const file = new File([img.blob], "ThaOCR demo page.jpg", {type: "image/jpeg", lastModified: Date.now()});
    const keep = pending; pending = [];          // only the sample: files waiting on the Scan page stay there
    try { await addFiles([file]); startJob(); } finally { pending = keep; }
  } catch (e) { console.warn(e); toast("The demo could not start: " + (e.message || e)); if (btn && btn.isConnected) btn.disabled = false; }
}

/* ---------------------------------------------------------------- "What this device can do" */
const HOME_STAGES = [
  {k: "layout", name: "Page layout", ic: "grid", what: "Finds the parts of a page: paragraphs, titles, tables, stamps, logos and signatures."},
  {k: "textdet", name: "Line finder", ic: "list", what: "Finds every line of text, even small or slightly tilted ones."},
  {k: "rec", name: "Reader", ic: "ក", what: "Reads each line, letter by letter, in Khmer and English."},
  {k: "font", name: "Font matcher", ic: "type", what: "Spots the typeface, bold text and size, so Word and PDF look like the original."},
  {k: "structure", name: "Order and structure", ic: "layers", what: "Works out the reading order, and which lines are headings, paragraphs or lists."},
  {k: "alt", name: "Handwriting second opinion", ic: "pencil", what: "Reads unsure lines (handwriting, text under a stamp) a second time and keeps the better reading."},
  {k: "doclayout", name: "PaddleOCR-VL layout (optional)", ic: "sparkles", what: "A much larger layout model from PaddleOCR-VL that finds regions and reading order in one pass. Off unless you turn it on in Settings."},
];
const HOME_STAGE_NAME = {layout: "Page layout", textdet: "Line finder", rec: "Reader", font: "Font matcher", structure: "Order and structure"};
const homeSize = id => { const s = T.spec(id); return s && T.manifest && T.manifest.sizes ? T.manifest.sizes[s.file] || 0 : 0; };
/** a short, plain name for a model: "Reader v3 · compact" */
function homeModelName(id) {
  const s = T.spec(id); if (!s) return id;
  if (s.kind === "pp_doclayout_onnx") return (/PP-DocLayoutV\d/.exec(s.label || "") || [id])[0];
  const base = {layout: "Layout", textdet: "Line finder", rec: /hw/.test(id) ? "Handwriting reader" : "Reader", font: "Fonts", structure: "Structure"}[s.stage] || s.stage;
  return `${base} ${s.version}${/int8/.test(id) ? " · compact" : s.stage === "rec" ? " · full size" : ""}`;
}
/** why this model set, in plain words */
function homeWhy(info, tier) {
  if (info.mobile) return "This is a phone or tablet, so ThaOCR uses its smallest models: a quicker first download and less memory.";
  if (tier === "high") return info.webgpu ? "This computer has a graphics chip the browser can use, so it can run the most accurate reader." : "This is a fast computer, so it can run the most accurate reader.";
  if (tier === "mid") return "A typical computer: a compact reader that is quick and accurate.";
  return info.saveData ? "Data Saver is on, so ThaOCR uses its smallest models." : "This computer has few processor cores or little memory, so ThaOCR uses its smallest models.";
}

async function homeFillDevice(tok) {
  const live = () => tok === HOME_TOK && $("#h_dev");
  try { await homeDeviceReady(); await T.loadManifestSafe(); } catch (e) { console.warn(e); }
  if (!live()) return;
  const box = $("#h_dev");
  if (!DEVICE || !RECO || !T.manifest) { box.innerHTML = `<p class="mut" style="margin:0 0 12px">ThaOCR could not check this device just now (no connection?). Scanning still works: the models are picked when you start.</p><button class="btn sm" type="button" id="h_dev_retry">${icon("refresh", "s")}Try again</button>`; box.removeAttribute("aria-busy");
    $("#h_dev_retry").onclick = () => { box.innerHTML = skel(["48%", "80%"], 24); homeFillDevice(HOME_TOK); }; return; }
  const info = DEVICE, rec = T.recommend(info), picked = store.settings.tier || rec.tier, choice = chosenModels();
  const be = T.plannedBackend(store.settings.backend || "auto", info), gpu = be === "webgpu";
  const rt = T.RUNTIME_BYTES[be];
  const setChoice = t => t === rec.tier ? rec.choice : tierModels(t).choice;
  const stageIds = ch => ["layout", "textdet", "rec", "font", "structure"].map(k => ch[k]).filter(Boolean);
  const setBytes = t => stageIds(setChoice(t)).reduce((a, id) => a + homeSize(id), 0);
  let plan = null, cached = {};
  try { plan = await downloadPlanHere(choice);   // the same plan as the Scan chip, the download card, the notice and Help
    await Promise.all(T.manifest.models.map(async m => { cached[m.id] = await T.isCached(T.modelUrl(m)); })); } catch (e) { console.warn(e); }
  if (!live()) return;
  const loaded = T.loaded(), mfiles = plan ? plan.files.filter(f => f.stage !== "runtime") : [], have = mfiles.filter(f => f.cached).length;
  const rtNeed = !loaded && !!plan && !plan.files[0].cached;   // the reading engine comes with the first scan; then the browser keeps it
  const need = loaded || !plan ? 0 : plan.bytes;
  const b = T.benchmarkStored(), est = b ? T.estimate(b, 40) : null;
  const recM = T.spec(choice.rec), altNeeded = !(recM && recM.handwriting);
  const altId = (() => { const hw = T.manifest.models.filter(m => m.stage === "rec" && /hw/.test(m.id)); return (hw.find(m => /int8/.test(m.id)) || hw[0] || {}).id || null; })();
  const rank = {low: 0, mid: 1, high: 2}, tooBig = info.mobile || rec.tier === "low";

  const fact = (label, val, sub) => `<div class="h-fact"><dt>${label}</dt><dd><b>${val}</b>${sub ? `<span>${sub}</span>` : ""}</dd></div>`;
  const computeSub = gpu ? "The fastest way to read." : info.mobile ? "The steadiest choice on a phone." : info.webgpu ? "Picked in Settings." : "This browser can't use the graphics chip.";
  const dlVal = loaded ? "Nothing: ready" : need ? `${T.fmtBytes(need)}, once` : "Nothing: all here";
  const dlSub = loaded ? "The models are loaded." : `${have} of ${mfiles.length} models already on this device${rtNeed ? ` · includes the ${T.fmtBytes(rt)} reading engine` : ""}`;
  const speedVal = est ? `About ${est} s a page` : "Measured after your first scan";
  const speedSub = est ? "Measured on this device, for a full page." : "A computer is faster than a phone.";
  const setBadge = t => { const out = [];
    if (t === rec.tier) out.push(`<i class="rec">Recommended</i>`);
    if (rank[t] > rank[rec.tier]) out.push(`<i class="h-warn">${rank[t] - rank[rec.tier] > 1 || (tooBig && t === "high") ? "Not recommended here" : "May be slow here"}</i>`);
    return out.join(""); };

  const status = (txt, cls = "") => `<span class="badge ${cls}">${cls ? `<span class="dot"></span>` : ""}${txt}</span>`;
  const row = (s, model, size, st) => `<div class="h-model"><span class="h-model-i">${s.ic.length === 1 ? `<span class="h-glyph" lang="km">${s.ic}</span>` : icon(s.ic, "s")}</span>
    <div class="grow"><b>${s.name}</b><p>${s.what}</p>${model ? `<span class="small mut">${esc(model)}${size ? ` · ${T.fmtBytes(size)}` : ""}</span>` : ""}</div><div class="h-model-st">${st}</div></div>`;
  const usedSt = id => loaded && T.active && Object.values(T.active).includes(id) ? status("Loaded", "ok") : cached[id] ? status("On this device", "ok") : status("Downloads at first scan");
  const docEngines = T.manifest.models.filter(m => m.kind === "pp_doclayout_onnx"), engineOn = docEngines.find(m => m.id === choice.layout);
  const rows = HOME_STAGES.map(s => {
    if (s.k === "alt") return altNeeded && altId ? row(s, homeModelName(altId), homeSize(altId), cached[altId] ? status("On this device", "ok") : status("Only when needed"))
      : row(s, "", 0, status("Not needed here") + `<span class="small mut">This device's reader already learned handwriting.</span>`);
    if (s.k === "doclayout") return row(s, docEngines.map(m => `${homeModelName(m.id)} ${T.fmtBytes(homeSize(m.id))}`).join(" · "), 0,
      engineOn ? status("In use", "ok") : tooBig ? status("Too heavy for this device", "warn") : status("Optional · off"));
    return row(s, homeModelName(choice[s.k]), homeSize(choice[s.k]), usedSt(choice[s.k])); }).join("");

  // details: every model in the manifest, grouped by stage
  const sets = {low: setChoice("low"), mid: setChoice("mid"), high: setChoice("high")};
  const mStatus = m => {
    if (m.kind === "pp_doclayout_onnx") return m.id === choice.layout ? status("In use", "ok") : tooBig ? status("Too heavy for this device", "warn") : status("Optional · off");
    if (choice[m.stage] === m.id) return status("Used here", "ok");
    if (m.id === altId) return altNeeded ? status("Second opinion, when needed") : status("Not needed here");
    const inSets = ["low", "mid", "high"].filter(t => sets[t][m.stage] === m.id);
    if (inSets.length && info.mobile && m.stage === "rec" && !/int8/.test(m.id)) return status("Not recommended here", "warn");
    if (inSets.length) return status(inSets.map(t => TIER_LABEL[t]).join(" / ") + " set");
    return status("Older version");
  };
  const groupsHtml = ["layout", "textdet", "rec", "font", "structure"].map(st => { const ms = T.modelsFor(st).filter(m => m.kind !== "pp_doclayout_onnx"); if (!ms.length) return "";
    return `<tr class="h-mgroup"><th colspan="3">${HOME_STAGE_NAME[st]}</th></tr>` + ms.map(m => `<tr><td><b>${esc(homeModelName(m.id))}</b><span class="small mut">${esc(m.label || m.id)}<br><code>${esc(m.id)}</code></span></td>
      <td class="num">${homeSize(m.id) ? T.fmtBytes(homeSize(m.id)) : "–"}</td><td>${mStatus(m)}${cached[m.id] ? `<span class="small h-ok">${icon("check", "s")}Downloaded</span>` : ""}</td></tr>`).join(""); }).join("");
  const yes = v => v ? "Yes" : "No";
  const tech = [
    ["Processor threads", String(info.threads)], ["Memory", info.memoryGB ? `${info.memoryGB} GB (as the browser reports it)` : "Not reported"],
    ["WebGPU (graphics chip)", info.webgpu ? "Yes" + (info.gpuName ? ` · ${esc(info.gpuName)}` : "") : "No"], ["WebAssembly SIMD", yes(info.simd)],
    ["Several threads at once", info.threadsOK ? "On" : "Off (this host does not send the isolation headers)"], ["Phone or tablet", yes(info.mobile)],
    ["Connection", info.downlinkMbps ? `about ${info.downlinkMbps} Mb/s${info.saveData ? " · Data Saver on" : ""}` : info.saveData ? "Data Saver on" : "Not reported"],
    ["Browser storage", info.storage && info.storage.quota ? `${fmtSize(info.storage.usage)} used of ${fmtSize(info.storage.quota)}` : "Not reported"],
    ["Reading engine", `ONNX Runtime Web on ${gpu ? "WebGPU" : "WebAssembly"} · ${T.fmtBytes(rt)}`],
    ["Line finder page size", `${(RECO.scale || {}).longMin} to ${(RECO.scale || {}).longMax} px (long side)`],
    ["Why this set", esc(rec.reasons.join(" · "))],
  ];

  box.removeAttribute("aria-busy");
  box.innerHTML = `
   <h3 class="title-1">${TIER_LABEL[picked]}</h3>
   <p>${homeWhy(info, rec.tier)}${picked === rec.tier ? "" : ` You picked this set in Settings. Recommended: ${TIER_LABEL[rec.tier]}.`}</p>
   <dl class="h-facts">
    ${fact("Still to download", dlVal, dlSub)}
    ${fact("Reads on", gpu ? "Graphics chip" : "Processor", computeSub)}
    ${fact("Speed", speedVal, speedSub)}
   </dl>
   <details class="h-details"><summary><span>Change the model set or see the technical facts</span>${icon("chevron-down", "s")}</summary>
    <p class="h-subp">Bigger sets read a little better and download more. A new set loads at the next scan.</p>
    <div class="tiers h-sets" id="h_sets">${["low", "mid", "high"].map(t => `<button type="button" class="tier ${picked === t ? "on" : ""}" data-t="${t}" aria-pressed="${picked === t}"><b>${TIER_LABEL[t]}</b><span>${TIER_SUB[t]}</span><span class="h-setsz">${T.fmtBytes(setBytes(t) + rt)} download</span>${setBadge(t)}</button>`).join("")}</div>
    <h3 class="h-sub">The models, step by step</h3>
    <div class="h-models">${rows}</div>
    <h3 class="h-sub">This device</h3>
    <div class="h-tech">${tech.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join("")}</div>
    <h3 class="h-sub">Every model ThaOCR has</h3>
    <div class="h-mtable-wrap"><table class="h-mtable"><thead><tr><th>Model</th><th class="num">Size</th><th>On this device</th></tr></thead><tbody>${groupsHtml}
     <tr class="h-mgroup"><th colspan="3">Optional layout from PaddleOCR-VL (Apache-2.0)</th></tr>${docEngines.map(m => `<tr><td><b>${esc(homeModelName(m.id))}</b><span class="small mut">${esc(m.label || m.id)}<br><code>${esc(m.id)}</code></span></td><td class="num">${T.fmtBytes(homeSize(m.id))}</td><td>${mStatus(m)}${cached[m.id] ? `<span class="small h-ok">${icon("check", "s")}Downloaded</span>` : ""}</td></tr>`).join("")}</tbody></table></div>
    <p class="small mut">Change any of them in <a class="lnk" href="#/settings">Settings</a>. The model files are free on <a class="lnk" href="${esc(modelsPage())}" target="_blank" rel="noopener">Hugging Face</a>.</p>
   </details>`;
  box.querySelectorAll("#h_sets .tier").forEach(t => t.onclick = () => { if (ocrBusy()) { busyToast(); return; } if (t.dataset.t === picked) return;
    setTier(t.dataset.t); toast(TIER_LABEL[t.dataset.t] + " · loads on the next scan"); homeFillDevice(HOME_TOK); });

  // the sample button and the FAQ mention this device's download
  const note = $("#h_demo_note");
  if (note && !loaded && need) note.textContent = `The first scan downloads about ${T.fmtBytes(need)}, once.`;
  const lim = $("#h_lim_dl");
  if (lim && need) lim.textContent = `About ${T.fmtBytes(need)} for this device. The models download once, then stay in this browser.`;
}
