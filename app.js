/* ThaOCR — client-only app. Everything (models, OCR, storage) runs in this browser; there is no server.
   Views: scan (home) · process · review & export · documents · settings · help. */
"use strict";
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const fmtMs = v => v == null ? "–" : v >= 1000 ? (v / 1000).toFixed(1) + " s" : Math.round(v) + " ms";
const fmtSize = b => b >= 1e9 ? (b / 1e9).toFixed(1) + " GB" : b >= 1e6 ? (b / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1e3)) + " KB";
const when = t => { const d = new Date(t), now = new Date(); const hm = d.toTimeString().slice(0, 5);
  if (d.toDateString() === now.toDateString()) return "Today, " + hm; const y = new Date(now - 864e5); if (d.toDateString() === y.toDateString()) return "Yesterday, " + hm;
  return d.toLocaleDateString(undefined, {month: "short", day: "numeric"}) + ", " + hm; };
/* icons: Phosphor, regular weight (MIT, @phosphor-icons/core 2.1.1); 256 viewBox, filled */
const ICONS = {
  'grid': '<path d="M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z"/>',
  'scan': '<path d="M224,40V80a8,8,0,0,1-16,0V48H176a8,8,0,0,1,0-16h40A8,8,0,0,1,224,40ZM80,208H48V176a8,8,0,0,0-16,0v40a8,8,0,0,0,8,8H80a8,8,0,0,0,0-16Zm136-40a8,8,0,0,0-8,8v32H176a8,8,0,0,0,0,16h40a8,8,0,0,0,8-8V176A8,8,0,0,0,216,168ZM40,88a8,8,0,0,0,8-8V48H80a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8V80A8,8,0,0,0,40,88ZM80,72h96a8,8,0,0,1,8,8v96a8,8,0,0,1-8,8H80a8,8,0,0,1-8-8V80A8,8,0,0,1,80,72Zm8,96h80V88H88Z"/>',
  'folder': '<path d="M216,72H130.67L102.93,51.2a16.12,16.12,0,0,0-9.6-3.2H40A16,16,0,0,0,24,64V200a16,16,0,0,0,16,16H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72Zm0,128H40V64H93.33L123.2,86.4A8,8,0,0,0,128,88h88Z"/>',
  'layers': '<path d="M230.91,172A8,8,0,0,1,228,182.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,169.09l92,53.65,92-53.65A8,8,0,0,1,230.91,172ZM220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26Z"/>',
  'sliders': '<path d="M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24A16,16,0,1,1,88,80,16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z"/>',
  'help': '<path d="M140,180a12,12,0,1,1-12-12A12,12,0,0,1,140,180ZM128,72c-22.06,0-40,16.15-40,36v4a8,8,0,0,0,16,0v-4c0-11,10.77-20,24-20s24,9,24,20-10.77,20-24,20a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-.72c18.24-3.35,32-17.9,32-35.28C168,88.15,150.06,72,128,72Zm104,56A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/>',
  'upload': '<path d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0ZM93.66,77.66,120,51.31V144a8,8,0,0,0,16,0V51.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,77.66Z"/>',
  'camera': '<path d="M208,56H180.28L166.65,35.56A8,8,0,0,0,160,32H96a8,8,0,0,0-6.65,3.56L75.71,56H48A24,24,0,0,0,24,80V192a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V80A24,24,0,0,0,208,56Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8H80a8,8,0,0,0,6.66-3.56L100.28,48h55.43l13.63,20.44A8,8,0,0,0,176,72h32a8,8,0,0,1,8,8ZM128,88a44,44,0,1,0,44,44A44.05,44.05,0,0,0,128,88Zm0,72a28,28,0,1,1,28-28A28,28,0,0,1,128,160Z"/>',
  'search': '<path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/>',
  'copy': '<path d="M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z"/>',
  'refresh': '<path d="M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z"/>',
  'download': '<path d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z"/>',
  'check': '<path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z"/>',
  'check-circle': '<path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/>',
  'alert': '<path d="M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM222.93,203.8a8.5,8.5,0,0,1-7.48,4.2H40.55a8.5,8.5,0,0,1-7.48-4.2,7.59,7.59,0,0,1,0-7.72L120.52,44.21a8.75,8.75,0,0,1,15,0l87.45,151.87A7.59,7.59,0,0,1,222.93,203.8ZM120,144V104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,180Z"/>',
  'info': '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z"/>',
  'file': '<path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z"/>',
  'image': '<path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,16V158.75l-26.07-26.06a16,16,0,0,0-22.63,0l-20,20-44-44a16,16,0,0,0-22.62,0L40,149.37V56ZM40,172l52-52,80,80H40Zm176,28H194.63l-36-36,20-20L216,181.38V200ZM144,100a12,12,0,1,1,12,12A12,12,0,0,1,144,100Z"/>',
  'more': '<path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z"/>',
  'zap': '<path d="M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z"/>',
  'smartphone': '<path d="M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16ZM72,64H184V192H72Zm8-32h96a8,8,0,0,1,8,8v8H72V40A8,8,0,0,1,80,32Zm96,192H80a8,8,0,0,1-8-8v-8H184v8A8,8,0,0,1,176,224Z"/>',
  'chevron-down': '<path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"/>',
  'chevron-left': '<path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"/>',
  'rotate-cw': '<path d="M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1,0-16H211.4L184.81,71.64l-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,0,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60L224,85.8V56a8,8,0,1,1,16,0Z"/>',
  'rotate-ccw': '<path d="M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L44.59,96H72a8,8,0,0,1,0,16H24a8,8,0,0,1-8-8V56a8,8,0,0,1,16,0V85.8L60.25,60A96,96,0,0,1,224,128Z"/>',
  'scissors': '<path d="M157.73,113.13A8,8,0,0,1,159.82,102L227.48,55.7a8,8,0,0,1,9,13.21l-67.67,46.3a7.92,7.92,0,0,1-4.51,1.4A8,8,0,0,1,157.73,113.13Zm80.87,85.09a8,8,0,0,1-11.12,2.08L136,137.7,93.49,166.78a36,36,0,1,1-9-13.19L121.83,128,84.44,102.41a35.86,35.86,0,1,1,9-13.19l143,97.87A8,8,0,0,1,238.6,198.22ZM80,180a20,20,0,1,0-5.86,14.14A19.85,19.85,0,0,0,80,180ZM74.14,90.13a20,20,0,1,0-28.28,0A19.85,19.85,0,0,0,74.14,90.13Z"/>',
  'files': '<path d="M213.66,66.34l-40-40A8,8,0,0,0,168,24H88A16,16,0,0,0,72,40V56H56A16,16,0,0,0,40,72V216a16,16,0,0,0,16,16H168a16,16,0,0,0,16-16V200h16a16,16,0,0,0,16-16V72A8,8,0,0,0,213.66,66.34ZM168,216H56V72h76.69L168,107.31v84.53c0,.06,0,.11,0,.16s0,.1,0,.16V216Zm32-32H184V104a8,8,0,0,0-2.34-5.66l-40-40A8,8,0,0,0,136,56H88V40h76.69L200,75.31Zm-56-32a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h48A8,8,0,0,1,144,152Zm0,32a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h48A8,8,0,0,1,144,184Z"/>',
  'minus': '<path d="M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128Z"/>',
  'redo': '<path d="M170.34,130.34,204.69,96H88a48,48,0,0,0,0,96h88a8,8,0,0,1,0,16H88A64,64,0,0,1,88,80H204.69L170.34,45.66a8,8,0,0,1,11.32-11.32l48,48a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32-11.32Z"/>',
  'chevron-right': '<path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"/>',
  'arrow-right': '<path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/>',
  'x': '<path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/>',
  'select': '<path d="M152,40a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h32A8,8,0,0,1,152,40Zm-8,168H112a8,8,0,0,0,0,16h32a8,8,0,0,0,0-16ZM208,32H184a8,8,0,0,0,0,16h24V72a8,8,0,0,0,16,0V48A16,16,0,0,0,208,32Zm8,72a8,8,0,0,0-8,8v32a8,8,0,0,0,16,0V112A8,8,0,0,0,216,104Zm0,72a8,8,0,0,0-8,8v24H184a8,8,0,0,0,0,16h24a16,16,0,0,0,16-16V184A8,8,0,0,0,216,176ZM40,152a8,8,0,0,0,8-8V112a8,8,0,0,0-16,0v32A8,8,0,0,0,40,152Zm32,56H48V184a8,8,0,0,0-16,0v24a16,16,0,0,0,16,16H72a8,8,0,0,0,0-16ZM72,32H48A16,16,0,0,0,32,48V72a8,8,0,0,0,16,0V48H72a8,8,0,0,0,0-16Z"/>',
  'trash': '<path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z"/>',
  'panel': '<path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM40,56H80V200H40ZM216,200H96V56H216V200Z"/>',
  'panel-right': '<g transform="translate(256 0) scale(-1 1)"><path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM40,56H80V200H40ZM216,200H96V56H216V200Z"/></g>',
  'undo': '<path d="M232,144a64.07,64.07,0,0,1-64,64H80a8,8,0,0,1,0-16h88a48,48,0,0,0,0-96H51.31l34.35,34.34a8,8,0,0,1-11.32,11.32l-48-48a8,8,0,0,1,0-11.32l48-48A8,8,0,0,1,85.66,45.66L51.31,80H168A64.07,64.07,0,0,1,232,144Z"/>',
  'type': '<path d="M208,56V88a8,8,0,0,1-16,0V64H136V192h24a8,8,0,0,1,0,16H96a8,8,0,0,1,0-16h24V64H64V88a8,8,0,0,1-16,0V56a8,8,0,0,1,8-8H200A8,8,0,0,1,208,56Z"/>',
  'bold': '<path d="M178.48,115.7A44,44,0,0,0,148,40H80a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8h80a48,48,0,0,0,18.48-92.3ZM88,56h60a28,28,0,0,1,0,56H88Zm72,136H88V128h72a32,32,0,0,1,0,64Z"/>',
  'italic': '<path d="M200,56a8,8,0,0,1-8,8H157.77L115.1,192H144a8,8,0,0,1,0,16H64a8,8,0,0,1,0-16H98.23L140.9,64H112a8,8,0,0,1,0-16h80A8,8,0,0,1,200,56Z"/>',
  'zoom-in': '<path d="M152,112a8,8,0,0,1-8,8H120v24a8,8,0,0,1-16,0V120H80a8,8,0,0,1,0-16h24V80a8,8,0,0,1,16,0v24h24A8,8,0,0,1,152,112Zm77.66,117.66a8,8,0,0,1-11.32,0l-50.06-50.07a88.11,88.11,0,1,1,11.31-11.31l50.07,50.06A8,8,0,0,1,229.66,229.66ZM112,184a72,72,0,1,0-72-72A72.08,72.08,0,0,0,112,184Z"/>',
  'zoom-out': '<path d="M152,112a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h64A8,8,0,0,1,152,112Zm77.66,117.66a8,8,0,0,1-11.32,0l-50.06-50.07a88.11,88.11,0,1,1,11.31-11.31l50.07,50.06A8,8,0,0,1,229.66,229.66ZM112,184a72,72,0,1,0-72-72A72.08,72.08,0,0,0,112,184Z"/>',
  'expand': '<path d="M216,48V96a8,8,0,0,1-16,0V67.31l-42.34,42.35a8,8,0,0,1-11.32-11.32L188.69,56H160a8,8,0,0,1,0-16h48A8,8,0,0,1,216,48ZM98.34,146.34,56,188.69V160a8,8,0,0,0-16,0v48a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16H67.31l42.35-42.34a8,8,0,0,0-11.32-11.32ZM208,152a8,8,0,0,0-8,8v28.69l-42.34-42.35a8,8,0,0,0-11.32,11.32L188.69,200H160a8,8,0,0,0,0,16h48a8,8,0,0,0,8-8V160A8,8,0,0,0,208,152ZM67.31,56H96a8,8,0,0,0,0-16H48a8,8,0,0,0-8,8V96a8,8,0,0,0,16,0V67.31l42.34,42.35a8,8,0,0,0,11.32-11.32Z"/>',
  'fit': '<path d="M200,80v32a8,8,0,0,1-16,0V88H160a8,8,0,0,1,0-16h32A8,8,0,0,1,200,80ZM96,168H72V144a8,8,0,0,0-16,0v32a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16ZM232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM216,200V56H40V200H216Z"/>',
  'sparkles': '<path d="M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z"/>',
  'clock': '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z"/>',
  'plus': '<path d="M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z"/>',
  'external': '<path d="M224,104a8,8,0,0,1-16,0V59.32l-66.33,66.34a8,8,0,0,1-11.32-11.32L196.68,48H152a8,8,0,0,1,0-16h64a8,8,0,0,1,8,8Zm-40,24a8,8,0,0,0-8,8v72H48V80h72a8,8,0,0,0,0-16H48A16,16,0,0,0,32,80V208a16,16,0,0,0,16,16H176a16,16,0,0,0,16-16V136A8,8,0,0,0,184,128Z"/>',
  'play': '<path d="M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z"/>',
  'list': '<path d="M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z"/>',
  'braces': '<path d="M43.18,128a29.78,29.78,0,0,1,8,10.26c4.8,9.9,4.8,22,4.8,33.74,0,24.31,1,36,24,36a8,8,0,0,1,0,16c-17.48,0-29.32-6.14-35.2-18.26-4.8-9.9-4.8-22-4.8-33.74,0-24.31-1-36-24-36a8,8,0,0,1,0-16c23,0,24-11.69,24-36,0-11.72,0-23.84,4.8-33.74C50.68,38.14,62.52,32,80,32a8,8,0,0,1,0,16C57,48,56,59.69,56,84c0,11.72,0,23.84-4.8,33.74A29.78,29.78,0,0,1,43.18,128ZM240,120c-23,0-24-11.69-24-36,0-11.72,0-23.84-4.8-33.74C205.32,38.14,193.48,32,176,32a8,8,0,0,0,0,16c23,0,24,11.69,24,36,0,11.72,0,23.84,4.8,33.74a29.78,29.78,0,0,0,8,10.26,29.78,29.78,0,0,0-8,10.26c-4.8,9.9-4.8,22-4.8,33.74,0,24.31-1,36-24,36a8,8,0,0,0,0,16c17.48,0,29.32-6.14,35.2-18.26,4.8-9.9,4.8-22,4.8-33.74,0-24.31,1-36,24-36a8,8,0,0,0,0-16Z"/>',
  'pause': '<path d="M200,32H160a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm0,176H160V48h40ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Zm0,176H56V48H96Z"/>',
  'percent': '<path d="M205.66,61.64l-144,144a8,8,0,0,1-11.32-11.32l144-144a8,8,0,0,1,11.32,11.31ZM50.54,101.44a36,36,0,0,1,50.92-50.91h0a36,36,0,0,1-50.92,50.91ZM56,76A20,20,0,1,0,90.14,61.84h0A20,20,0,0,0,56,76ZM216,180a36,36,0,1,1-10.54-25.46h0A35.76,35.76,0,0,1,216,180Zm-16,0a20,20,0,1,0-5.86,14.14A19.87,19.87,0,0,0,200,180Z"/>',
  'sun': '<path d="M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z"/>',
  'moon': '<path d="M233.54,142.23a8,8,0,0,0-8-2,88.08,88.08,0,0,1-109.8-109.8,8,8,0,0,0-10-10,104.84,104.84,0,0,0-52.91,37A104,104,0,0,0,136,224a103.09,103.09,0,0,0,62.52-20.88,104.84,104.84,0,0,0,37-52.91A8,8,0,0,0,233.54,142.23ZM188.9,190.34A88,88,0,0,1,65.66,67.11a89,89,0,0,1,31.4-26A106,106,0,0,0,96,56,104.11,104.11,0,0,0,200,160a106,106,0,0,0,14.92-1.06A89,89,0,0,1,188.9,190.34Z"/>',
  'monitor': '<path d="M208,40H48A24,24,0,0,0,24,64V176a24,24,0,0,0,24,24h72v16H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V200h72a24,24,0,0,0,24-24V64A24,24,0,0,0,208,40ZM48,56H208a8,8,0,0,1,8,8v80H40V64A8,8,0,0,1,48,56ZM208,184H48a8,8,0,0,1-8-8V160H216v16A8,8,0,0,1,208,184Z"/>',
  'cpu': '<path d="M152,96H104a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V104A8,8,0,0,0,152,96Zm-8,48H112V112h32Zm88,0H216V112h16a8,8,0,0,0,0-16H216V56a16,16,0,0,0-16-16H160V24a8,8,0,0,0-16,0V40H112V24a8,8,0,0,0-16,0V40H56A16,16,0,0,0,40,56V96H24a8,8,0,0,0,0,16H40v32H24a8,8,0,0,0,0,16H40v40a16,16,0,0,0,16,16H96v16a8,8,0,0,0,16,0V216h32v16a8,8,0,0,0,16,0V216h40a16,16,0,0,0,16-16V160h16a8,8,0,0,0,0-16Zm-32,56H56V56H200v95.87s0,.09,0,.13,0,.09,0,.13V200Z"/>',
  'shield': '<path d="M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm0,72c0,37.07-13.66,67.16-40.6,89.42A129.3,129.3,0,0,1,128,223.62a128.25,128.25,0,0,1-38.92-21.81C61.82,179.51,48,149.3,48,112l0-56,160,0ZM82.34,141.66a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32l-56,56a8,8,0,0,1-11.32,0Z"/>',
  'pencil': '<path d="M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.68,147.31,64l24-24L216,84.68Z"/>',
  'arrow-left': '<path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z"/>',
  'split': '<path d="M104,32H64A16,16,0,0,0,48,48V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32Zm0,176H64V48h40ZM192,32H152a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,192,32Zm0,176H152V48h40Z"/>',
};
const icon = (name, cls = "") => `<svg class="i ${cls}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${ICONS[name] || ""}</svg>`;
const LOW = 0.8;          // a line below this confidence needs review
const KHMER = /[ក-៿]/;
const CROP_CLASSES = new Set(["figure", "logo", "stamp", "photo", "qr_code", "barcode", "signature", "decoration", "checkbox", "formula"]);
const ROLE = {text: "Paragraph", title: "Title", section_header: "Section", list: "List", table: "Table", header: "Header", footer: "Footer", page_number: "Page number", caption: "Caption", footnote: "Footnote", handwriting: "Handwriting", form_field: "Form field", logo: "Logo", stamp: "Stamp", figure: "Figure", decoration: "Ornament", photo: "Photo", signature: "Signature", qr_code: "QR code", barcode: "Barcode"};
const HEAVY = new Set(["Khmer OS Muol", "Khmer OS Muol Light", "Khmer OS Muol Pali", "Khmer OS Bokor", "Khmer OS Metal Chrieng", "Koulen", "Dangrek", "Bayon", "Angkor", "Taprom"]);
const FONT_FILES = {"Khmer OS": ["KhmerOS.ttf"], "Khmer OS System": ["KhmerOSsys.ttf"], "Khmer OS Battambang": ["KhmerOSbattambang.ttf", "Battambang-Bold.ttf"], "Khmer OS Content": ["KhmerOScontent.ttf", "Content-Bold.ttf"], "Khmer OS Siemreap": ["KhmerOSsiemreap.ttf"], "Khmer OS Muol": ["KhmerOSmuol.ttf"], "Khmer OS Muol Light": ["KhmerOSmuollight.ttf"], "Khmer OS Muol Pali": ["KhmerOSmuolpali.ttf"], "Khmer OS Bokor": ["KhmerOSbokor.ttf"], "Khmer OS Metal Chrieng": ["KhmerOSmetalchrieng.ttf"], "Khmer OS Fasthand": ["KhmerOSfasthand.ttf"], "Khmer OS Freehand": ["KhmerOSfreehand.ttf"], "Noto Sans Khmer": ["NotoSansKhmer-Regular.ttf", "NotoSansKhmer-Bold.ttf"], "Noto Serif Khmer": ["NotoSerifKhmer-Regular.ttf", "NotoSerifKhmer-Bold.ttf"], "Khmer Digital": ["KhmerDigital-Regular.ttf", "KhmerDigital-Bold.ttf"], "Hanuman": ["Hanuman[wght].ttf"], "Kantumruy Pro": ["KantumruyPro[wght].ttf"], "Nokora": ["Nokora[wght].ttf"], "Odor Mean Chey": ["OdorMeanChey-Regular.ttf"], "Chenla": ["Chenla.ttf"], "Preahvihear": ["Preahvihear-Regular.ttf"], "Suwannaphum": ["Suwannaphum-Regular.ttf", "Suwannaphum-Bold.ttf"], "Koulen": ["Koulen-Regular.ttf"], "Dangrek": ["Dangrek-Regular.ttf"], "Bayon": ["Bayon-Regular.ttf"], "Angkor": ["Angkor-Regular.ttf"], "Taprom": ["Taprom-Regular.ttf"]};
const LATIN = {"Latin serif": '"Liberation Serif","Times New Roman",serif', "Latin sans": '"Liberation Sans",Arial,sans-serif'};


/* ---------------------------------------------------------------- store (IndexedDB via ThaOCR.db + settings in localStorage) */
const T = window.ThaOCR;
const store = {
  skey: "thaocr.settings.v1", docs: [], jobs: [],
  settings: {output: "docx", name: "Local user", models: {}, backend: "auto", tier: null, noticeSeen: false, longMin: null, longMax: null, rules: true,
    layout: null},  // layout: a layout model that also gives roles and reading order (PP-DocLayout from PaddleOCR-VL), or null = ThaOCR's layout + structure models
  load() { try { Object.assign(this.settings, JSON.parse(localStorage.getItem(this.skey) || "{}")); } catch {} },
  save() { localStorage.setItem(this.skey, JSON.stringify(this.settings)); },
  async init() { this.load(); this.docs = await T.db.all(); for (const d of this.docs) d.image_url = await T.db.imageUrl(d.page_id); },
  async put(doc, blob) { const i = this.docs.findIndex(d => d.page_id === doc.page_id); if (!blob && i >= 0 && this.docs[i] !== doc) return false; /* a stale copy: the page was read again meanwhile */ const {image_url, ...rest} = doc; await T.db.put(rest, blob); if (blob) doc.image_url = await T.db.imageUrl(doc.page_id); if (i >= 0) this.docs[i] = doc; else this.docs.unshift(doc); },
  get(id) { return this.docs.find(d => d.page_id === id); },
  async del(id) { this.docs = this.docs.filter(d => d.page_id !== id); await T.db.del(id); },
  async clear() { this.docs = []; await T.db.clear(); },
};

function summarize(res, filename, jobId, fileSize) {
  const lines = res.blocks.flatMap(b => b.lines || []).filter(l => l.text);
  const conf = lines.length ? lines.reduce((a, l) => a + l.confidence, 0) / lines.length : 0;
  const {image_blob, canvas, ...result} = res;
  return {page_id: res.page_id, filename, job: jobId, size: fileSize || 0, image_url: "", width: res.width, height: res.height,
    created: Date.now(), lines: lines.length, chars: lines.reduce((a, l) => a + l.text.length, 0), avg_conf: conf,
    low: lines.filter(l => l.confidence < LOW).length, lang: lines.some(l => /[A-Za-z]{3,}/.test(l.text)) && lines.some(l => KHMER.test(l.text)) ? "Khmer + EN" : lines.some(l => KHMER.test(l.text)) ? "Khmer" : "English",
    models: res.models, timings: res.timings, result, status: "completed", reviewed: {}};
}
const docStatus = d => d.status === "failed" ? ["Failed", "bad"] : d.status === "processing" ? ["Processing", "ink"] : (d.low - Object.keys(d.reviewed || {}).length) > 0 ? ["Needs review", "warn"] : ["Done", "ok"];

/* ---------------------------------------------------------------- theme: system / light / dark
   index.html sets data-theme before the first paint; this keeps it in sync with the saved choice and the OS. */
const THEME_KEY = "thaocr.theme", darkMq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : {matches: false};
const themePref = () => { try { const t = localStorage.getItem(THEME_KEY); return t === "light" || t === "dark" ? t : "system"; } catch { return "system"; } };
function applyTheme(animate) {
  const pref = themePref(), dark = pref === "dark" || (pref === "system" && darkMq.matches), root = document.documentElement;
  if (animate && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) { root.classList.add("theme-anim"); clearTimeout(applyTheme.t); applyTheme.t = setTimeout(() => root.classList.remove("theme-anim"), 320); }
  root.dataset.theme = dark ? "dark" : "light";
  const meta = $('meta[name="theme-color"]'); if (meta) meta.content = dark ? "#131209" : "#fbfbfa";
  const to = dark ? "Light mode" : "Dark mode";  // top-right button (desktop) and top-bar button (phones)
  document.querySelectorAll(".themetog").forEach(b => { b.dataset.tip = to; b.setAttribute("aria-label", "Switch to " + to.toLowerCase()); if (!b.classList.contains("tip")) b.title = to; });
  document.querySelectorAll("#s_theme button").forEach(x => { const on = x.dataset.v === pref; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); });
}
function setTheme(t) { try { if (t === "system") localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, t); } catch { } applyTheme(true); }
if (darkMq.addEventListener) darkMq.addEventListener("change", () => { if (themePref() === "system") applyTheme(true); });

/* ---------------------------------------------------------------- device + models */
let DEVICE = null, RECO = null, LOADING = null;
async function deviceCheck() { DEVICE = await T.deviceInfo(); await T.loadManifestSafe(); RECO = T.recommend(DEVICE);
  const t = store.settings.tier; if (t && t !== RECO.tier) RECO = Object.assign({}, RECO, tierModels(t));   // the model set picked in Settings outlasts a reload
  return RECO; }
/** "GPU" or "CPU": what the next scan runs on (Settings > Compute; Automatic is the CPU on a phone) */
const computeName = want => T.plannedBackend(want || store.settings.backend || "auto", DEVICE) === "webgpu" ? "GPU" : "CPU";
T.loadManifestSafe = async () => { if (T.manifest) return T.manifest; const r = await fetch(T.config.manifestBase + "models.json", {cache: "no-cache"}); T.manifest = await r.json(); return T.manifest; };
/** The model of every stage: the device's model set, then the layout engine picked in Settings > Layout (it survives a
    change of model set), then the per-stage overrides of Settings > Models. */
function chosenModels() { const base = RECO ? RECO.choice : (T.manifest ? T.manifest.defaults : {}), eng = store.settings.layout && T.spec(store.settings.layout) ? {layout: store.settings.layout} : {}; return Object.assign({}, base, eng, store.settings.models || {}); }
/** Pick the layout model. One that gives roles and reading order itself (PP-DocLayout) is the layout engine; any other is a per-stage override. */
function setLayoutModel(id) { const m = Object.assign({}, store.settings.models); delete m.layout; if (id && T.layoutGivesStructure(id)) store.settings.layout = id; else { store.settings.layout = null; if (id) m.layout = id; } store.settings.models = m; store.save(); resetModels(); }
function applyScale() { const sc = RECO ? RECO.scale : {longMin: 1600, longMax: 2200}; T.config.longMin = store.settings.longMin || sc.longMin; T.config.longMax = store.settings.longMax || sc.longMax; T.config.backend = store.settings.backend || "auto"; T.config.rules = store.settings.rules !== false; }
/** The download plan of THIS device: its model set (chosenModels) on the compute it will run (Settings > Compute;
    Automatic = the GPU on a computer with WebGPU, the CPU on a phone). Every download size the app shows comes from here
    (Home, the Scan chip, the welcome notice, Help, the download card), so they always agree.
    -> T.downloadPlan's {bytes: still to download, files, cachedFiles} + total: the whole first download */
async function downloadPlanHere(choice) { const plan = await T.downloadPlan(choice || chosenModels(), T.plannedBackend(store.settings.backend || "auto", DEVICE)); plan.total = plan.files.reduce((a, f) => a + f.size, 0); return plan; }
/** the welcome notice and the Help page: this device's download in words (after the device check; before it, a size-free line) */
async function fillDownloadText() {
  const els = ["#notice_dl", "#help_dl"].map(s => $(s)).filter(Boolean); if (!els.length || !DEVICE || !T.manifest) return;
  try { const plan = await downloadPlanHere(), loaded = T.loaded();
    const txt = loaded || !plan.bytes ? `The reading models (${T.fmtBytes(plan.total)}) are already on this device.` : `About ${T.fmtBytes(plan.bytes)} for this device, downloaded once at the first scan.`;
    els.forEach(el => { if (el.isConnected) el.textContent = txt + (el.dataset.after || ""); }); } catch (e) { console.warn(e); } }
/** Load the chosen model set (once); onProgress(text, fraction, info). Every caller hears the progress, also one that joins a
    load already running (the preload on page open, then the Scan page): it gets the latest state at once. */
const LOAD_EARS = new Set(); let LOAD_LAST = null;
function ensureModels(onProgress) {
  if (onProgress) { LOAD_EARS.add(onProgress); if (LOADING && LOAD_LAST) try { onProgress(...LOAD_LAST); } catch (e) { console.warn(e); } }
  const off = () => { if (onProgress) LOAD_EARS.delete(onProgress); };
  if (LOADING) return LOADING.finally(off);
  const tell = (...a) => { LOAD_LAST = a; for (const f of LOAD_EARS) { try { f(...a); } catch (e) { console.warn(e); } } };
  LOADING = (async () => {
    applyScale(); const choice = chosenModels(), plan = await downloadPlanHere(choice), total = Math.max(1, plan.total);
    const sizeOf = st => (plan.files.find(f => f.stage === st) || {}).size || 0, cur = {}, done = new Set(); let lastGot = 0, lastT = performance.now(), speed = 0, stage = null, cached = false;
    // info for the download card (renderProcess): bytes, speed, which models are in, and while the runtime loads (no byte
    // count from a script tag) how far the bar may trickle and how fast
    const report = (msg, frac, extra) => { const got = Object.values(cur).reduce((a, b) => a + b, 0), now = performance.now();
      if (now - lastT > 500 && !cached) { const s = (got - lastGot) / ((now - lastT) / 1000); if (s > 0) speed = speed ? 0.7 * speed + 0.3 * s : s; lastGot = got; lastT = now; }
      tell(msg, frac ?? Math.min(0.98, got / total), Object.assign({stage, got, total, speed, cached, files: plan.files.map(f => ({stage: f.stage, size: f.size, done: done.has(f.stage) || (f.size > 0 && (cur[f.stage] || 0) >= f.size)}))}, extra)); };
    await T.load(choice, p => { stage = p.stage; cached = !!p.fromCache;
      if (p.stage === "runtime") { if (p.done) { done.add("runtime"); cur.runtime = sizeOf("runtime"); report("The reading engine is ready"); }
        else { cur.runtime = 0; const rs = sizeOf("runtime") || T.RUNTIME_BYTES.wasm; report("Getting the reading engine…", undefined, {ahead: rs / total, tau: Math.max(2, rs / 3e6 / 2)}); } return; }
      cur[p.stage] = p.got; if (p.total && p.got >= p.total) done.add(p.stage); report(`${p.fromCache ? "Loading" : "Downloading"} the ${p.stage} model…`); });
    plan.files.forEach(f => done.add(f.stage));
    if (!T.benchmarkStored() || T.benchmarkStored().backend !== T.backendUsed || T.benchmarkStored().models.rec !== T.active.rec || T.benchmarkStored().models.layout !== T.active.layout) { stage = "bench"; report("Measuring speed on this device…", 0.99); await T.benchmark(); }
    stage = "ready"; report("Ready", 1); sidebar();
  })().catch(e => { LOADING = null; LOAD_LAST = null; throw e; });
  return LOADING.finally(off);
}
const loadedFonts = new Set();
function ensureFont(fam) { if (loadedFonts.has(fam) || !FONT_FILES[fam] || !window.FontFace) return; loadedFonts.add(fam);
  const files = FONT_FILES[fam]; files.forEach((f, i) => { const ff = new FontFace(fam, `url("fonts/${encodeURIComponent(f)}")`, {weight: files.length > 1 ? (i ? "700" : "400") : "100 900"});
    ff.load().then(x => { document.fonts.add(x); document.dispatchEvent(new Event("fontsready")); }).catch(() => {}); }); }
const lineFont = (b, l) => (l && l.font && l.font.confidence >= 0.5) ? l.font : (b.font || null);
function fontStack(b, l) { const f = lineFont(b, l), fam = f && f.family; if (!fam) return 'var(--khm)'; if (LATIN[fam]) return LATIN[fam]; ensureFont(fam); return `"${fam}",var(--khm)`; }
function fontScale(b, l) { if (!KHMER.test(l.text || "")) return 1; const f = lineFont(b, l); if (f && FONT_FILES[f.family]) return /^Noto/.test(f.family) ? 1.2 : 1; return 1.15; }

/* ---------------------------------------------------------------- drawing: original with boxes */
function drawOriginal(canvas, img, page, opts) {
  const S = Math.max(1, page.width / 1000), c = canvas.getContext("2d"), k = opts.scale && opts.scale < 1 ? opts.scale : 1;
  canvas.width = Math.max(1, Math.round(page.width * k)); canvas.height = Math.max(1, Math.round(page.height * k)); c.setTransform(k, 0, 0, k, 0, 0); c.drawImage(img, 0, 0, page.width, page.height);
  if (!opts.boxes) return;
  for (const b of page.blocks) {
    c.strokeStyle = b.color || "#111111"; c.lineWidth = 2 * S; c.setLineDash(CROP_CLASSES.has(b.cls) ? [6 * S, 4 * S] : []);
    c.strokeRect(b.box.x, b.box.y, b.box.width, b.box.height); c.setLineDash([]);
    if (opts.labels) { const tx = `${ROLE[b.cls] || b.cls} · ${Math.round(b.score * 100)}%`; c.font = `${12 * S}px Inter,system-ui`;
      const w = c.measureText(tx).width + 10 * S, h = 17 * S; c.fillStyle = b.color || "#111111"; c.fillRect(b.box.x, Math.max(0, b.box.y - h), w, h);
      c.fillStyle = "#fff"; c.fillText(tx, b.box.x + 5 * S, Math.max(12 * S, b.box.y - 5 * S)); }
    if (opts.lines) for (const l of b.lines || []) { c.strokeStyle = l.confidence < LOW ? "rgba(217,119,6,.95)" : "rgba(17,17,17,.45)"; c.lineWidth = 1.2 * S;
      c.strokeRect(l.box.x, l.box.y, l.box.width, l.box.height); if (l.confidence < LOW) { c.fillStyle = "rgba(217,119,6,.10)"; c.fillRect(l.box.x, l.box.y, l.box.width, l.box.height); } }
  }
}

/* ---------------------------------------------------------------- the rebuilt (editable) page */
function buildDocPage(doc, onEdit) {
  const page = doc.result, el = document.createElement("div"); el.className = "docpage"; el.style.width = page.width + "px"; el.style.height = page.height + "px";
  for (const b of page.blocks) {
    if (CROP_CLASSES.has(b.cls) || !(b.lines || []).length) {
      if (b.crop && b.crop.url) { const im = document.createElement("img"); im.className = "crop"; im.src = b.crop.url; im.style.cssText = `left:${b.box.x}px;top:${b.box.y}px;width:${b.box.width}px;height:${b.box.height}px`; el.appendChild(im); }
      continue;
    }
    for (const l of b.lines) {
      if (!l.text) continue;
      const lf = lineFont(b, l), heavy = !!(lf && HEAVY.has(lf.family));
      const px = (b.font_px ? b.font_px * fontScale(b, l) : l.box.height * 0.78);
      const d = document.createElement("div"); d.className = "ln" + (l.confidence < LOW && !(doc.reviewed || {})[lineKey(b, l)] ? " lo" : "") + (heavy ? " heavy" : "") + ((doc.reviewed || {})[lineKey(b, l)] ? " chg" : "");
      d.contentEditable = "true"; d.spellcheck = false; d.dataset.key = lineKey(b, l);
      const base = l.baseline != null ? l.baseline : l.box.y + l.box.height * 0.78;
      d.style.cssText = `left:${l.box.x}px;top:${base - px}px;font-size:${px}px;font-family:${fontStack(b, l)};color:${l.text_color || b.text_color || "#111"};${lf && lf.slant === "italic" ? "font-style:italic;" : ""}${(l.bold || (lf && lf.weight === "bold" && !(l.spans || []).length)) && !heavy ? "font-weight:700;" : ""}`;
      d.innerHTML = (l.spans && l.spans.length) ? l.spans.map(s => s.bold && !heavy ? `<b>${esc(s.text)}</b>` : esc(s.text)).join(" ") : esc(l.text);
      d.addEventListener("blur", () => { const t = d.innerText.replace(/\s+$/, ""); if (t !== l.text) onEdit(b, l, t); });
      el.appendChild(d);
      if (l.bullet && l.bullet_box) { const bb = l.bullet_box, ch = b.font_px ? b.font_px / 1.4 : l.box.height * 0.5, cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2, col = l.text_color || "#111", s = document.createElement("span"); s.className = "bu";
        if (l.bullet === "-") s.style.cssText = `left:${cx - ch * 0.22}px;top:${cy - Math.max(0.5, ch * 0.05)}px;width:${ch * 0.45}px;height:${Math.max(1, ch * 0.1)}px;background:${col}`;
        else s.style.cssText = `left:${cx - ch * 0.22}px;top:${cy - ch * 0.22}px;width:${ch * 0.44}px;height:${ch * 0.44}px;border:${Math.max(1, ch * 0.09)}px solid ${col};border-radius:50%`;
        el.appendChild(s); }
    }
  }
  // shrink a line that overflows its box (fonts differ from the print)
  requestAnimationFrame(() => fitLines(el, page));
  document.addEventListener("fontsready", () => fitLines(el, page));
  return el;
}
function fitLines(el, page) {
  const byKey = {}; for (const b of page.blocks) for (const l of b.lines || []) byKey[lineKey(b, l)] = l;
  for (const d of el.querySelectorAll(".ln")) { const l = byKey[d.dataset.key]; if (!l) continue; d.style.transform = ""; const w = d.offsetWidth, max = l.box.width * 1.06;
    if (w > max && w > 0) { d.style.transformOrigin = "left bottom"; d.style.transform = `scaleX(${(max / w).toFixed(3)})`; } }
}
const lineKey = (b, l) => `${b.id}:${l.reading_order}`;
function scaleToFit(wrapper, inner, pageW, pageH) { const k = Math.min(1, (wrapper.clientWidth - 2) / pageW); inner.style.transform = `scale(${k})`; inner.style.transformOrigin = "top left"; wrapper.style.height = pageH * k + "px"; }

/* ---------------------------------------------------------------- text output */
/* Paragraphs flow as one text: the lines of a paragraph are joined the way the pipeline joins them (no space between
   Khmer syllables, a space otherwise), from the CURRENT line texts so edits are included. */
const joinWrapped = (a, b) => T.pipeline && T.pipeline.joinWrapped ? T.pipeline.joinWrapped(a, b) : (a && b ? a + " " + b : a || b);
/** a text block's paragraphs in reading order -> [{level, bullet, lines}] (a line outside every paragraph keeps its own row) */
function blockParas(b) {
  const lines = (b.lines || []).filter(l => l.text), byOrder = new Map(lines.map(l => [l.reading_order, l])), used = new Set(), out = [];
  for (const p of b.paragraphs || []) { const pl = (p.lines || []).map(o => byOrder.get(o)).filter(l => l && !used.has(l)); if (!pl.length) continue; pl.forEach(l => used.add(l)); out.push({level: p.indent_level || 0, bullet: p.bullet || pl[0].bullet || null, lines: pl}); }
  for (const l of lines) if (!used.has(l)) out.push({level: l.indent_level || 0, bullet: l.bullet || null, lines: [l]});
  return out.sort((p, q) => p.lines[0].reading_order - q.lines[0].reading_order);
}
/** width of the text column each block sits in (decides which line breaks are wraps; see T.pipeline.softBreaks):
    - blocks of a side-by-side header/footer row (letterhead, motto): the page's text width, so their stacked lines stay;
    - body blocks with another block beside them over several lines (two-column text, text next to a figure): the
      span between those neighbours; otherwise the page's text width. */
function columnWidths(page) {
  const doc = page.document, W = page.width, m = doc && doc.margins, left = m ? m.left : 0.08 * W, right = m ? W - m.right : 0.92 * W, full = Math.max(1, right - left);
  const inRow = new Set(), mark = e => { if (e.columns) e.columns.forEach(c => c.elements.forEach(mark)); else if (e.items) e.items.forEach(mark); else if (e.block) inRow.add(e.block); };
  if (doc && doc.elements) doc.elements.forEach(e => { if (e.columns) mark(e); });
  const boxes = (page.blocks || []).map(b => ({id: b.id, x0: b.box.x, y0: b.box.y, x1: b.box.x + b.box.width, y1: b.box.y + b.box.height, lh: U_median((b.lines || []).map(l => l.box.height)) || 0}));
  const cache = new Map();
  return id => { if (cache.has(id)) return cache.get(id); let w = full; const me = boxes.find(b => b.id === id);
    if (me && !inRow.has(id) && me.lh) { let L = left, R = right;
      for (const o of boxes) { if (o.id === id) continue; const ov = Math.min(me.y1, o.y1) - Math.max(me.y0, o.y0); if (ov < 2.5 * me.lh) continue;
        if (o.x0 >= me.x1 - 2) R = Math.min(R, o.x0); else if (o.x1 <= me.x0 + 2) L = Math.max(L, o.x1); }
      w = Math.max(1, R - L); }
    cache.set(id, w); return w; };
}
const U_median = a => { if (!a.length) return 0; const v = a.slice().sort((x, y) => x - y); return v[v.length >> 1]; };
const hasJoin = () => !!(T.pipeline && T.pipeline.joinLines);
const paraText = (p, cw) => hasJoin() ? T.pipeline.joinLines(p.lines, cw) : p.lines.reduce((a, l) => joinWrapped(a, l.text), "");
const paraHtml = (p, cw) => (hasJoin() ? T.pipeline.runsWithBreaks(p.lines, cw) : [{text: paraText(p, cw)}]).map(r => r.bold ? `<b>${esc(r.text)}</b>` : esc(r.text)).join("");
function blockTextMd(b, cw) { if (b.table) return b.table.rows.map(r => r.cells.map(c => c.text || "").join("\t")).join("\n"); return blockParas(b).map(p => "\t".repeat(p.level) + (p.bullet ? p.bullet + " " : "") + paraText(p, cw)).join("\n"); }
/** a page's text in reading order: the Document view's paragraphs (T.pipeline.composeBlocks), or per block for a page without them */
function pageText(page) { const bs = page.document && T.pipeline && T.pipeline.composeBlocks ? T.pipeline.composeBlocks(page, {columnWidth: columnWidths(page)}) : null; if (bs) return T.pipeline.blocksText(bs);
  const cw = columnWidths(page); return [...page.blocks].sort((a, b) => a.reading_order - b.reading_order).map(b => blockTextMd(b, cw(b.id))).filter(Boolean).join("\n\n"); }


/* ---------------------------------------------------------------- shell */
const view = $("#view");
let JOB = null;          // the job running in this tab
let pending = [];        // files waiting on the Scan page: [{file, url, w, h}]
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2400); }
function setSideCollapsed(c) {  // ChatGPT-style: full sidebar <-> icon rail, remembered in this browser
  $("#shell").classList.toggle("collapsed", c); localStorage.setItem("thaocr.sideCollapsed", c ? "1" : "0");
  const t = $("#sidetog"); t.title = (c ? "Open" : "Close") + " sidebar (Ctrl+Shift+S)"; t.setAttribute("aria-label", c ? "Open sidebar" : "Close sidebar"); t.setAttribute("aria-expanded", String(!c));
  setTimeout(() => window.dispatchEvent(new Event("resize")), 220);  // let the canvases / document view re-fit after the slide
}
function sidebar() {
  const r = location.hash.split("/")[1] || "scan";
  document.querySelectorAll(".nav").forEach(a => { const on = a.dataset.r === r || (r === "process" && a.dataset.r === "scan") || (r === "review" && a.dataset.r === "documents");
    a.classList.toggle("cur", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  $("#n_docs").textContent = $("#ln_docs").textContent = groups(store.docs).length || "";
  const job = JOB && JOB.status === "running", pill = $("#running");
  pill.classList.toggle("hide", !(job || RERUN) || (job && r === "process"));
  if (job) { pill.href = "#/process"; $("#running_txt").textContent = "Working…"; $("#running_pct").textContent = Math.round(JOB.done / JOB.total * 100) + "%"; }
  else if (RERUN) { pill.href = "#/review/" + RERUN.pid; $("#running_txt").textContent = "Re-reading…"; $("#running_pct").textContent = Math.min(99, Math.round((RERUN.i - 1 + RERUN.frac) / RERUN.n * 100)) + "%"; }
  $("#dev").textContent = "Private · " + (T.loaded() ? (T.backendUsed === "webgpu" ? "GPU" : "CPU") + " ready" : DEVICE ? computeName() : "checking…");
}
const docTitle = d => d.filename.replace(/\.[^.]+$/, "");
/* A multi-page PDF is one document made of several page records (one per page). Pages share a group key. */
const PAGE_RE = /^(.*) · page (\d+)$/;
function groupKey(d) { if (d.group) return d.group; const m = PAGE_RE.exec(d.filename); return m && d.job ? d.job + ":" + m[1] : d.page_id; }
function groupName(d) { if (d.group_name) return d.group_name; const m = PAGE_RE.exec(d.filename); return m ? m[1] : d.filename; }
function pageNo(d) { if (d.page_no) return d.page_no; const m = PAGE_RE.exec(d.filename); return m ? +m[2] : 1; }
function groupDocs(key) { return store.docs.filter(x => groupKey(x) === key).sort((a, b) => pageNo(a) - pageNo(b) || a.created - b.created); }
function groups(docs) { const seen = new Map(); for (const d of docs) { const k = groupKey(d); if (!seen.has(k)) seen.set(k, []); seen.get(k).push(d); } return [...seen.values()].map(g => g.sort((a, b) => pageNo(a) - pageNo(b) || a.created - b.created)); }
const groupTitle = g => groupName(g[0]).replace(/\.[^.]+$/, "");
function groupStatus(g) { if (g.some(d => d.status === "failed")) return ["Failed", "bad"]; if (g.some(d => d.status === "processing")) return ["Processing", "ink"]; return g.some(d => (d.low - Object.keys(d.reviewed || {}).length) > 0) ? ["Needs review", "warn"] : ["Done", "ok"]; }
function groupConf(g) { const n = g.reduce((a, d) => a + d.lines, 0); return n ? g.reduce((a, d) => a + d.avg_conf * d.lines, 0) / n : 0; }
const groupText = g => g.length === 1 ? pageText(g[0].result) : g.map((d, i) => `----- page ${i + 1} -----\n\n` + pageText(d.result)).join("\n\n");
async function deleteGroup(g) { for (const d of g) await store.del(d.page_id); }
async function rerunGroup(g) { if (!(await rerunPages(g))) return; afterRerun(g); }
/** after a re-run: redraw the re-read document's review page; refresh the Documents list keeping its search; leave any
    other page (and what the user is typing there) alone */
function afterRerun(g) { const h = location.hash; if (g.some(d => h === "#/review/" + d.page_id)) route(); else if (h === "#/documents") { if ($("#q") && $("#q").value) $("#q").dispatchEvent(new Event("input")); else route(); } }
const TIER_LABEL = {high: "Best quality", mid: "Balanced", low: "Light"};
const TIER_ICON = {high: "sparkles", mid: "zap", low: "smartphone"};
const TIER_SUB = {high: "GPU or fast computer", mid: "Most computers", low: "Phones · smallest models"};
const TIER_TECH = {high: "fp32 recogniser v2.4, detector at 2200 px", mid: "int8 recogniser, detector at 1800 px", low: "int8 recogniser and layout model, detector at 1300 px"};
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
/** loading placeholder: one bar per width, shaped like the content it stands in for */
const skel = (widths, h = 16) => widths.map(w => `<i class="skel" style="width:${w};height:${h}px"></i>`).join("");

/* ---------------------------------------------------------------- documents table (shared) */
function docsTable(docs, searching) {
  const gs = groups(docs);
  if (!gs.length) return searching ? `<div class="empty"><div class="ico">${icon("search", "l")}</div><b>No matches</b><span>Try another word.</span></div>`
    : `<div class="empty"><div class="ico">${icon("folder", "l")}</div><b>No documents yet</b><span>Your scans will appear here.</span><a class="btn p" href="#/scan">${icon("scan")}Scan a page</a></div>`;
  return `<table class="tbl"><thead><tr><th>Name</th><th>Status</th><th class="c-conf">Confidence</th><th class="c-date">Date added</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
  ${gs.map(g => { const d = g[0], [st, cls] = groupStatus(g), pc = Math.round(groupConf(g) * 1000) / 10, lines = g.reduce((a, x) => a + x.lines, 0), pdfText = g.filter(x => x.result && x.result.source === "pdf-text").length; return `<tr class="click" data-id="${d.page_id}" data-g="${esc(groupKey(d))}" tabindex="0">
   <td><div class="doc"><div class="ic"><img src="${d.image_url}" alt="" loading="lazy"></div><div class="grow"><b>${esc(groupName(d))}</b><span>${[g.length > 1 ? plural(g.length, "page") : "", plural(lines, "line"), pdfText ? "PDF text" : ""].filter(Boolean).join(" · ")}</span></div></div></td>
   <td><span class="badge ${cls}"><span class="dot"></span>${st}</span></td>
   <td class="c-conf"><span class="acc"><span class="bar"><i class="${pc >= 95 ? "ok" : "warn"}" style="width:${pc}%"></i></span><span class="num">${pc.toFixed(1)}%</span></span></td>
   <td class="c-date mut">${when(d.created)}</td>
   <td style="width:52px"><div class="rel"><button class="btn ghost sm icon more" data-id="${d.page_id}" title="More" aria-label="More actions" aria-haspopup="menu">${icon("more")}</button></div></td></tr>`; }).join("")}</tbody></table>`;
}
function wireDocsTable() {
  view.querySelectorAll("tr.click").forEach(tr => { tr.onclick = e => { if (e.target.closest(".more") || e.target.closest(".menu")) return; location.hash = "#/review/" + tr.dataset.id; };
    tr.onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && e.target === tr) { e.preventDefault(); location.hash = "#/review/" + tr.dataset.id; } }; });
  view.querySelectorAll(".more").forEach(btn => btn.onclick = e => { e.stopPropagation(); closeMenus(); const m = document.createElement("div"); m.className = "menu"; m.setAttribute("role", "menu");
    m.innerHTML = `<button data-a="open" role="menuitem">${icon("external")}Open</button><button data-a="docx" role="menuitem">${icon("file")}Word (.docx)</button><button data-a="pdf" role="menuitem">${icon("file")}PDF (.pdf)</button><button data-a="txt" role="menuitem">${icon("list")}Text (.txt)</button><hr><button data-a="rerun" role="menuitem">${icon("refresh")}Run OCR again</button><button data-a="del" class="danger" role="menuitem">${icon("trash")}Delete</button>`;
    btn.parentElement.appendChild(m); openMenu(m); m.onclick = async ev => { const a = ev.target.closest("button")?.dataset.a, d = store.get(btn.dataset.id); closeMenus(); if (!d) return; const g = groupDocs(groupKey(d));
      if (a === "open") location.hash = "#/review/" + d.page_id; if (a === "rerun") await rerunGroup(g); if (a === "docx") exportDocx(g); if (a === "pdf") exportPdf(g); if (a === "txt") download(groupTitle(g) + ".txt", groupText(g), "text/plain;charset=utf-8");
      if (a === "del") { if (!confirm(g.length > 1 ? `Delete this document and its ${g.length} pages?` : "Delete this document?")) return; await deleteGroup(g); route(); toast("Deleted"); } }; });
}
function closeMenus() { document.querySelectorAll(".menu").forEach(m => m.remove()); }
/** keyboard for a popup menu: focus the first item, arrows move, Esc closes and returns focus to the opener */
function openMenu(m) { const opener = document.activeElement, items = [...m.querySelectorAll("button")]; if (items[0] && opener && opener.matches && opener.matches(":focus-visible")) items[0].focus();
  m.onkeydown = e => { const i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus(); }
    else if (e.key === "Escape") { e.preventDefault(); closeMenus(); if (opener && opener.focus) opener.focus(); } }; }
document.addEventListener("click", e => { if (!e.target.closest(".menu") && !e.target.closest(".more") && !e.target.closest("#r_export")) closeMenus(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector(".menu")) closeMenus(); });

/* ---------------------------------------------------------------- scan (home) */
function pickFiles(cb, camera, accept) { const inp = $("#fileinput"); inp.accept = accept || "image/*,application/pdf,.pdf"; if (camera) inp.setAttribute("capture", "environment"); else inp.removeAttribute("capture"); inp.value = ""; inp.onchange = () => cb([...inp.files]); inp.click(); }
function wireDrop(el, cb) { el.ondragover = e => { e.preventDefault(); el.classList.add("on"); }; el.ondragleave = () => el.classList.remove("on"); el.ondrop = e => { e.preventDefault(); el.classList.remove("on"); cb([...e.dataTransfer.files].filter(f => /^image\//.test(f.type) || /\.(tiff?)$/i.test(f.name) || T.pdf.isPdf(f))); }; }
document.addEventListener("paste", e => { const f = [...(e.clipboardData?.files || [])].filter(x => x.type.startsWith("image/") || T.pdf.isPdf(x)); if (!f.length) return; if (location.hash.startsWith("#/select")) selAdd(f); else if (location.hash.startsWith("#/pdf")) ptAdd(f); else addAndShow(f); });
async function addFiles(files) {
  for (const f of files) {
    if (T.pdf.isPdf(f)) { const p = {file: f, url: "", w: 0, h: 0, pdf: {pages: 0, error: null}}; pending.push(p);
      try { const info = await T.pdf.peek(f); p.pdf.pages = info.pages; p.url = info.thumb; } catch (e) { console.warn(e); p.pdf.error = "Could not open this PDF"; }
      continue; }
    const url = URL.createObjectURL(f); const dims = await new Promise(res => { const im = new Image(); im.onload = () => res([im.naturalWidth, im.naturalHeight]); im.onerror = () => res([0, 0]); im.src = url; });
    pending.push({file: f, url, w: dims[0], h: dims[1]}); }
}
async function addAndShow(files) { await addFiles(files); const was = location.hash; location.hash = "#/scan"; if (was === "#/scan") route(); }
/** switch the model set (Best quality / Balanced / Light); the caller re-renders its page */
function setTier(t) { store.settings.tier = t === RECO.tier ? null : t; store.settings.models = {}; RECO = Object.assign({}, RECO, tierModels(t)); store.settings.longMin = null; store.settings.longMax = null; store.save(); resetModels(); }
/** the models and detector scale of a model set, whatever this device would be recommended */
function tierModels(t) { const fake = T.recommend(Object.assign({}, DEVICE, {webgpu: t === "high", mobile: t === "low", threads: t === "high" ? 8 : t === "low" ? 4 : 6, memoryGB: t === "low" ? 4 : 8})); return {choice: fake.choice, scale: fake.scale}; }
function devicePanel() {
  if (!DEVICE || !RECO) return `<div class="chips" aria-busy="true" aria-label="Checking this device">${skel(["128px", "160px"], 32)}</div>`;
  const tier = store.settings.tier || RECO.tier;
  return `<div class="chips">
    <span class="rel"><button type="button" class="chip" id="tier_chip" aria-haspopup="menu" title="${esc(RECO.reasons.join(" · "))} · click to change">${TIER_LABEL[tier]} model${icon("chevron-down", "s")}</button></span>
    <span class="chip plain ${T.loaded() ? "ok" : ""}">${icon(T.loaded() ? "check-circle" : "download", "s")}<span id="dl_line">${T.loaded() ? "Models ready" : "Models"}</span></span></div>`;
}
async function fillDownloadLine() { const el = $("#dl_line"); if (!el || T.loaded()) return; try { const plan = await downloadPlanHere(), dl = plan.bytes; el.textContent = dl > 0 ? `${T.fmtBytes(dl)} download, once` : "Models on device";
    if (dl > 0 && DEVICE.downlinkMbps) el.parentElement.title = `About ${Math.max(1, Math.round(dl * 8 / (DEVICE.downlinkMbps * 1e6)))} s on your connection`; } catch { el.parentElement.remove(); } }
/** a drop zone opens the file picker when clicked anywhere except its own buttons */
const clickToBrowse = (zone, btn) => { if (zone && btn) zone.onclick = e => { if (!e.target.closest("button,a,input")) btn.click(); }; };
function renderScan() {
  const n = pending.length, lowres = pending.filter(p => p.w && p.w < 1000), recent = store.docs.slice(0, 5), b = T.benchmarkStored();
  const nPages = pending.reduce((a, p) => a + (p.pdf ? Math.max(1, p.pdf.pages) : 1), 0), hasPdf = pending.some(p => p.pdf);
  const est = b ? Math.max(2, Math.round(nPages * T.estimate(b, 40))) : null;
  const meta = p => [p.pdf ? (p.pdf.pages ? `PDF · ${plural(p.pdf.pages, "page")}` : "PDF") : (p.w ? `${p.w} × ${p.h}` : ""), fmtSize(p.file.size)].filter(Boolean).join(" · ");
  view.innerHTML = `
  <div class="head"><div class="grow"><h1>Scan</h1><p>Get editable Khmer and English text from a photo, scan or PDF.</p></div></div>
  ${devicePanel()}
  <div class="drop ${n ? "compact" : ""}" id="drop"><div class="ico">${icon("upload", "l")}</div><div class="grow"><b>${n ? "Add more" : "Drop files here"}</b><div class="small">Images or PDF · or paste with ${PT_KEY.v}</div></div>
    <div class="acts"><button class="btn ${n ? "" : "p"}" id="s_browse">${icon("folder")}Choose files</button><button class="btn" id="s_cam">${icon("camera")}Camera</button></div></div>
  ${n ? `<div class="card">
    <div class="rowhead"><h2>${plural(n, "file")}</h2><div class="grow"></div><button class="btn ghost sm" id="s_clear">Clear</button></div>
    <div class="flist">${pending.map((p, i) => `<div class="frow">${p.url ? `<img src="${p.url}" alt="">` : `<div class="fico">${icon("file")}</div>`}<div class="grow"><b title="${esc(p.file.name)}">${esc(p.file.name)}</b><span class="small mut">${meta(p)}</span></div>
      ${p.pdf && p.pdf.error ? `<span class="badge bad"><span class="dot"></span>${esc(p.pdf.error)}</span>` : ""}${p.w && p.w < 1000 ? '<span class="badge warn" title="Small Khmer marks may be missed"><span class="dot"></span>Low res</span>' : ""}<button class="x" data-i="${i}" title="Remove" aria-label="Remove ${esc(p.file.name)}">${icon("x", "s")}</button></div>`).join("")}</div>
    ${lowres.length ? `<div class="note" style="margin:0 18px 14px">${icon("alert")}<div>Low resolution${lowres.length > 1 ? ` (${plural(lowres.length, "file")})` : ""}: small Khmer marks may be missed. Use 1500 px+ or a 300 DPI scan.</div></div>` : ""}
    <div class="startbar"><span class="small mut">${hasPdf ? plural(nPages, "page") : ""}${hasPdf && est ? " · " : ""}${est ? `${icon("clock", "s")}${hasPdf ? "up to" : "about"} ${est} s` : ""}</span><div class="grow"></div><button class="btn p lg" id="s_start">Start OCR ${icon("arrow-right")}</button></div></div>` : ""}
  ${recent.length ? `<div class="sec"><div class="sechead"><h2>Recent</h2><div class="grow"></div><a class="btn ghost sm" href="#/documents">View all ${icon("chevron-right", "s")}</a></div><div class="card">${docsTable(recent)}</div></div>` : ""}
  <p class="fine">${icon("shield", "s")}Files never leave this device. They are saved in this browser only, so export what you need.</p>`;
  fillDownloadLine();
  wireDrop($("#drop"), async f => { await addFiles(f); renderScan(); });
  $("#s_browse").onclick = () => pickFiles(async f => { await addFiles(f); renderScan(); });
  $("#s_cam").onclick = () => pickFiles(async f => { await addFiles(f); renderScan(); }, true);
  clickToBrowse($("#drop"), $("#s_browse"));
  if ($("#tier_chip")) $("#tier_chip").onclick = e => { e.stopPropagation(); const chip = e.currentTarget; if (chip.parentElement.querySelector(".menu")) { closeMenus(); return; } closeMenus();
    const cur = store.settings.tier || RECO.tier, m = document.createElement("div"); m.className = "menu l tiers"; m.setAttribute("role", "menu");
    m.innerHTML = `<div class="mhead">Model set</div>` + ["high", "mid", "low"].map(t => `<button data-t="${t}" role="menuitemradio" aria-checked="${cur === t}" title="${TIER_TECH[t]}"><span class="tico">${icon(TIER_ICON[t])}</span><span class="tx"><b>${TIER_LABEL[t]}${RECO.tier === t ? `<em class="rec">Recommended</em>` : ""}</b><span class="sub">${TIER_SUB[t]}</span></span><span class="tck">${cur === t ? icon("check", "s") : ""}</span></button>`).join("") + `<hr><button data-a="settings" role="menuitem" class="more-row">${icon("sliders", "s")}<span>Open Settings</span>${icon("chevron-right", "s")}</button>`;
    chip.parentElement.appendChild(m); openMenu(m);
    m.onclick = ev => { const b = ev.target.closest("button"); if (!b) return; closeMenus(); if (b.dataset.a === "settings") { location.hash = "#/settings"; return; } if (b.dataset.t !== cur) { setTier(b.dataset.t); toast(TIER_LABEL[b.dataset.t] + " · loads on the next scan"); renderScan(); } }; };
  if (n) {
    $("#s_clear").onclick = () => { pending = []; renderScan(); };
    view.querySelectorAll(".frow .x").forEach(b => b.onclick = () => { pending.splice(+b.dataset.i, 1); renderScan(); });
    $("#s_start").onclick = startJob;
  }
  wireDocsTable();
}

/* ---------------------------------------------------------------- job runner */
function startJob() {
  if (ocrBusy()) { busyToast(); return; }
  const files = pending.splice(0).filter(p => !(p.pdf && p.pdf.error)); if (!files.length) return;
  const entries = files.map(p => ({name: p.file.name, url: p.url, size: p.file.size, status: "queued", page_id: null, error: null, src: p, pdf: p.pdf ? {page: 0, pages: p.pdf.pages} : null}));
  JOB = {id: Date.now().toString(36), name: files.length > 1 ? `${files.length} files` : files[0].file.name, files: entries, total: entries.length, done: 0, status: "running", started: Date.now(), results: [], load: {msg: "Preparing…", frac: 0}, step: null};
  location.hash = "#/process";
  (async () => {
    // expand PDFs into one entry per page (opened once per file, kept open while its pages run)
    const docs = new Map();
    for (let i = 0; i < JOB.files.length; i++) { const f = JOB.files[i]; if (!f.pdf) continue;
      try { JOB.load = {msg: `Opening ${f.name}…`, frac: 0}; renderIfProcess(); const doc = await T.pdf.open(f.src.file); docs.set(f.src, doc); const n = doc.numPages, base = f.name.replace(/\.pdf$/i, "");
        const pages = Array.from({length: n}, (_, k) => ({name: n > 1 ? `${base} · page ${k + 1}` : f.name, url: k === 0 ? f.url : "", size: k === 0 ? f.size : 0, status: "queued", page_id: null, error: null, src: f.src, pdf: {page: k + 1, pages: n}, grp: {key: JOB.id + ":" + i, name: f.name}}));
        JOB.files.splice(i, 1, ...pages); i += n - 1; }
      catch (e) { console.warn(e); f.status = "failed"; f.error = "Could not open this PDF: " + (e.message || e); } }
    JOB.total = JOB.files.length; JOB.name = JOB.files.length > 1 ? `${JOB.files.length} pages` : JOB.files[0].name;
    let modelsReady = T.loaded();
    const needModels = async () => { if (modelsReady) { JOB.load = null; return; } await ensureModels((msg, frac, info) => { JOB.load = {msg, frac, info}; renderIfProcess(); }); modelsReady = true; JOB.load = null; };
    // PDF text pages need no OCR, but the small font + structure models (6 MB) give them headings, lists and fonts
    const needLight = async () => { if (T.sessions.structure || modelsReady) return; try { JOB.load = {msg: "Loading the layout helper models…", frac: 0};
        await T.load({layout: null, textdet: null, rec: null, font: chosenModels().font, structure: chosenModels().structure}, p => { JOB.load = {msg: `Loading ${p.id}…`, frac: p.total ? p.got / p.total : 0}; renderIfProcess(); }); }
      catch (e) { console.warn("helper models skipped", e); } JOB.load = null; };
    // images always need the models: start loading them before the first image so PDF text pages don't wait
    if (!JOB.files.some(f => !f.pdf)) JOB.load = null;
    for (let i = 0; i < JOB.files.length; i++) {
      const f = JOB.files[i]; if (f.status === "failed") { JOB.done = i + 1; continue; } f.status = "running"; JOB.current = i; renderIfProcess();
      try { const t0 = performance.now(); let res;
        if (f.pdf) { const doc = docs.get(f.src); const page = await doc.getPage(f.pdf.page);
          const probe = await T.pdf.textLayer(page, page.getViewport({scale: 1}), doc); if (!probe.usable) JOB.step = {stage: "pdf", msg: probe.reason + " · using OCR"};
          if (!probe.usable) await needModels(); else await needLight();
          res = await T.pdf.processPage(doc, f.pdf.page, {forceOcr: !probe.usable, reason: probe.reason, onStep: s => { JOB.step = s; renderIfProcess(); }}); }
        else { await needModels(); res = await T.process(f.src.file, s => { JOB.step = s; renderIfProcess(); }); }
        res.client_ms = performance.now() - t0;
        const doc = summarize(res, f.name, JOB.id, f.size); if (f.grp) { doc.group = f.grp.key; doc.group_name = f.grp.name; doc.page_no = f.pdf.page; doc.page_count = f.pdf.pages; } await store.put(doc, res.image_blob); f.status = "done"; f.page_id = res.page_id; f.url = doc.image_url; JOB.results.push(doc.result); JOB.lastImage = doc.image_url;
        if (res.source !== "pdf-text") T.learn(res.timings.total_ms, res.timings.lines_recognized); }
      catch (e) { console.error(e); f.status = "failed"; f.error = String(e.message || e); }
      JOB.done = i + 1; JOB.step = null; renderIfProcess(); sidebar();
    }
    for (const d of docs.values()) await T.pdf.close(d);
    JOB.status = "done"; renderIfProcess(); sidebar();
    const first = JOB.files.find(x => x.page_id); if (first && location.hash === "#/process") setTimeout(() => { if (location.hash === "#/process") location.hash = "#/review/" + first.page_id; }, 1200);
  })();
}
// progress callbacks come in bursts (a download chunk every few ms): paint at most once per frame
let procQueued = false;
function renderIfProcess() { if (procQueued || location.hash !== "#/process") return; procQueued = true; requestAnimationFrame(() => { procQueued = false; if (location.hash === "#/process") renderProcess(); }); }
function renderProcess() {
  if (!JOB) { view.innerHTML = `<div class="head"><div class="grow"><h1>Processing</h1></div></div><div class="card empty"><div class="ico">${icon("scan", "l")}</div><b>Nothing running</b><a class="btn p" href="#/scan">${icon("scan")}Scan a page</a></div>`; return; }
  const cur = JOB.files[Math.min(JOB.current ?? 0, JOB.files.length - 1)], last = JOB.results[JOB.results.length - 1], running = JOB.status === "running";
  const stepIdx = {pdf: 0, decode: 0, layout: 1, textdet: 2, rec: 3, font: 4, structure: 4, done: 5}; const si = JOB.step ? stepIdx[JOB.step.stage] : -1;
  const recFrac = JOB.step && JOB.step.stage === "rec" && JOB.step.total ? JOB.step.done / JOB.step.total : 0;
  const fileFrac = cur.status === "running" ? Math.min(0.95, (si < 0 ? 0 : si === 3 ? 0.35 + 0.5 * recFrac : si >= 4 ? 0.9 : si * 0.12)) : 0;
  const pct = JOB.load ? Math.round(JOB.load.frac * 100) : Math.round((JOB.done + (running ? fileFrac : 0)) / JOB.total * 100);
  const t = last ? last.timings : null, blocks = last ? last.blocks : [], n = cls => blocks.filter(b => b.cls === cls).length;
  const count = (k, w) => n(k) ? plural(n(k), w) : "";
  const stepsHtml = [
    ["Open file", last ? `${last.width} × ${last.height} px` : "", si > 0 || !!last, null],
    ["Find regions", t ? [plural(blocks.length, "region"), count("table", "table"), count("stamp", "stamp")].filter(Boolean).join(" · ") : "", si > 1 || !!t, t && t.layout_ms],
    ["Find lines", t ? plural(t.lines_detected, "line") : "", si > 2 || !!t, t && t.textdet_ms],
    ["Read text", t ? plural(t.lines_recognized, "line") : (JOB.step && JOB.step.stage === "rec" && JOB.step.total ? `${JOB.step.done} / ${JOB.step.total} lines` : ""), si > 3 || !!t, t && t.rec_ms],
    ["Fonts & order", t ? (t.structure === "model" ? "Learned structure" : t.structure === "layout" ? "Order from the layout model" : "Layout rules") : "", si > 4 || !!t, t && ((t.font_ms || 0) + (t.structure_ms || 0))],
    ["Build document", t ? "Ready" : "", !!t, null]];
  const failed = JOB.files.filter(f => f.status === "failed");
  const b = T.benchmarkStored(), remaining = running ? (JOB.load ? "" : `~${Math.max(1, Math.round((JOB.total - JOB.done - fileFrac) * (b ? T.estimate(b, 40) : 8)))} s left`) : `Took ${fmtMs(Date.now() - JOB.started)}`;
  const headHtml = `<div class="grow"><h1>${JOB.load ? "Getting ready…" : running ? "Reading…" : "Done"}</h1><p>${esc(JOB.name)}${JOB.total > 1 ? ` · ${Math.min(JOB.done + 1, JOB.total)} / ${JOB.total}` : ""}</p></div>
    ${running ? `<a class="btn" href="#/scan" title="OCR keeps running while you browse">Run in background</a>` : `<a class="btn p lg" href="#/review/${esc((JOB.files.find(x => x.page_id) || {}).page_id || "")}">Review ${icon("arrow-right")}</a>`}`;
  const badgeCls = `badge ${running ? "ink" : "ok"}`, badgeTxt = JOB.load ? "Loading" : running ? "Working" : "Done";
  const dl = JOB.load && JOB.load.info, msg = dl ? dlSub(dl) : JOB.load ? JOB.load.msg : remaining;
  const note = JOB.load ? (dl && dl.cached && dl.stage !== "runtime" ? "The models are already on this device." : `Downloads once. Next scans start instantly.`) : "";
  const steps = stepsHtml.map(([tt, s, done, ms], i) => ({cls: `step ${done ? "done" : running && !JOB.load && i === Math.max(0, si) ? "run" : ""}`, done, tt, s, ms}));
  const stepHtml = (st, i) => `<div class="${st.cls}" data-i="${i}"><span class="n">${st.done ? icon("check", "s") : i + 1}</span><div class="grow"><b>${st.tt}</b><span class="sub">${esc(st.s || "")}</span></div><span class="ms mono">${st.ms != null ? fmtMs(st.ms) : ""}</span></div>`;
  const filesHtml = JOB.total > 1 ? `<div class="card pad">${JOB.files.map(f => `<div class="kv"><span style="color:var(--ink)">${esc(f.name)}</span><span class="badge ${f.status === "done" ? "ok" : f.status === "failed" ? "bad" : f.status === "running" ? "ink" : ""}">${f.status === "done" ? "Done" : f.status === "failed" ? "Failed" : f.status === "running" ? "Working" : "Waiting"}</span></div>`).join("")}</div>` : "";
  const failedHtml = failed.length ? `<div class="note">${icon("alert")}<div>${failed.map(f => `<b>${esc(f.name)}</b>: ${esc(f.error)}`).join("<br>")}</div></div>` : "";
  const overlay = !!(last && last.page_id === cur.page_id), imgSrc = overlay ? JOB.lastImage : cur.url;
  const scan = running && cur.status === "running" ? (JOB.load ? "scanline soft" : "scanline") : "";
  const key = `${JOB.id}|${imgSrc}|${overlay}`, phase = JOB.load ? "load" : "run";
  // how far the next progress update will move the bar (%) and how long it should take (s): the bar trickles toward it, so it never
  // sits still between updates (recognition reports once per batch of 16 lines, which is many seconds on a phone)
  const pace = (() => { if (dl && dl.ahead) return {ahead: dl.ahead * 100, tau: dl.tau || 3}; if (!running || JOB.load) return {ahead: 0, tau: 3}; const bm = T.benchmarkStored() || {}, stg = JOB.step ? JOB.step.stage : "decode", n = JOB.step && JOB.step.total ? Math.min(16, JOB.step.total - JOB.step.done) : 0;
    const [d, secs] = stg === "rec" && JOB.step.total ? [0.5 * n / JOB.step.total, n * (bm.recMsPerLine || 120) * 1.25 / 1000] : stg === "layout" ? [0.12, (bm.layoutMs || 800) / 1000] : stg === "textdet" ? [0.11, (bm.detMs || 1500) * 1.3 / 1000] : stg === "font" || stg === "structure" ? [0.05, 1.5] : [0.12, 0.4];
    return {ahead: d / JOB.total * 100, tau: Math.max(0.4, secs / 2)}; })();

  // Build the page only when the picture changes; otherwise patch the parts that changed in place, so the scan
  // line, spinners and progress bar keep animating instead of restarting on every progress callback.
  if (!PVIEW || PVIEW.key !== key || !$("#p_stage")) {
    view.innerHTML = `
  <div class="head" id="p_head">${headHtml}</div>
  <div class="grid g-main" id="p_grid">
   <div class="card"><div class="panehead"><span class="ph-t" id="p_name">${esc(cur.name)}</span><div class="grow"></div>${zoomTools("p_zoom")}<span class="${badgeCls}" id="p_badge"><span class="dot"></span><span class="t">${badgeTxt}</span></span></div>
    <div class="stage zoomable" id="p_box"><div class="pageimg" id="p_stage"><img id="p_img" src="${esc(imgSrc)}" alt="" draggable="false"><canvas id="p_cv" class="hide"></canvas>${scan ? `<div class="${scan}"></div>` : ""}</div></div></div>
   <div style="display:flex;flex-direction:column;gap:16px">
    <div class="card pad">${DL_SCENE}<div style="display:flex;align-items:baseline;gap:14px"><div class="prog" id="p_pct">${pct}%</div><div class="mut small grow" style="text-align:right;text-wrap:balance" id="p_msg">${esc(msg)}</div></div><div class="bar" style="height:8px;margin-top:12px"><i id="p_bar" class="fill"></i></div>
      <div class="small mut" id="p_note" style="margin-top:10px${note ? "" : ";display:none"}">${note}</div></div>
    <div class="card pad"><div class="pipe" id="p_steps">${steps.map(stepHtml).join("")}</div></div>
    <div id="p_files">${filesHtml}</div><div id="p_failed">${failedHtml}</div></div></div>`;
    const prev = PVIEW && PVIEW.id === JOB.id && PVIEW.phase === phase ? PVIEW.disp : pct;
    const zstate = PVIEW && PVIEW.zfile === cur ? PVIEW.zstate : null;  // same file: the zoom stays when the result replaces the photo
    const pv = PVIEW = {key, id: JOB.id, phase, target: pct, disp: Math.min(prev, pct), running, ahead: pace.ahead, tau: pace.tau, html: {}, zfile: cur, zstate, zp: null};
    $("#p_pct").textContent = Math.round(PVIEW.disp) + "%"; $("#p_bar").style.transform = `scaleX(${(PVIEW.disp / 100).toFixed(4)})`;
    const img = $("#p_img"), cv = $("#p_cv");
    const mount = (w, h) => { if (!pv.zp && $("#p_box")) pv.zp = zoomPane({box: $("#p_box"), el: $("#p_stage"), bar: $("#p_zoom"), w, h, state: pv.zstate, onChange: st => { pv.zstate = st; }}); };
    img.onload = overlay ? () => { drawOriginal(cv, img, last, {boxes: true, labels: false, lines: true}); cv.classList.remove("hide"); img.classList.add("hide"); mount(last.width, last.height); }
      : () => mount(img.naturalWidth, img.naturalHeight);
    if (img.complete && img.naturalWidth) img.onload();
    paintDownload(dl, !!JOB.load, JOB.load && JOB.load.frac); progressLoop();
    return;
  }
  const set = (id, html) => { if (PVIEW.html[id] !== html) { PVIEW.html[id] = html; $("#" + id).innerHTML = html; } };
  set("p_head", headHtml); set("p_files", filesHtml); set("p_failed", failedHtml);
  $("#p_name").textContent = cur.name;
  const bd = $("#p_badge"); if (bd.className !== badgeCls) bd.className = badgeCls; bd.querySelector(".t").textContent = badgeTxt;
  $("#p_msg").textContent = msg; const nt = $("#p_note"); nt.textContent = note; nt.style.display = note ? "" : "none";
  paintDownload(dl, !!JOB.load, JOB.load && JOB.load.frac);
  const stage = $("#p_stage"); let sl = stage.querySelector(".scanline");
  if (scan && !sl) { sl = document.createElement("div"); stage.appendChild(sl); }
  if (sl) { if (scan) sl.className = scan; else sl.remove(); }
  $("#p_steps").querySelectorAll(".step").forEach((el, i) => { const st = steps[i];
    if (el.className !== st.cls) { const wasDone = el.classList.contains("done"); el.className = st.cls; if (wasDone !== st.done) el.querySelector(".n").innerHTML = st.done ? icon("check", "s") : String(i + 1); }
    el.querySelector(".sub").textContent = st.s || ""; el.querySelector(".ms").textContent = st.ms != null ? fmtMs(st.ms) : ""; });
  if (PVIEW.phase !== phase) { PVIEW.phase = phase; PVIEW.disp = Math.min(PVIEW.disp, pct); } // new phase: the bar may start again from 0
  PVIEW.target = pct; PVIEW.running = running; PVIEW.ahead = pace.ahead; PVIEW.tau = pace.tau; progressLoop();
}
/* ---------------------------------------------------------------- the model download card (first scan) */
// a line that says what is happening, and one chip per model that ticks off when it is in (the bar and bytes are above)
const DL_SCENE = `<div class="dl" id="p_dl" aria-live="polite"><div class="dl-status" id="p_fun"></div><div class="dl-chips" id="p_chips"></div></div>`;
const DL_NAMES = {runtime: "Engine", layout: "Layout", textdet: "Lines", rec: "Khmer reader", font: "Fonts", structure: "Order"};
function dlFun(i) {
  if (!i) return "";
  if (i.stage === "ready") return "Ready. Reading your page now";
  if (i.stage === "bench") return "Timing how fast this device reads…";
  if (i.cached && i.stage !== "runtime") return "Unpacking the models saved on this device…";
  return {runtime: "Downloading the reading engine…", layout: "Downloading the page layout model…", textdet: "Downloading the line finder…", rec: "Downloading the Khmer reader…", font: "Downloading the font matcher…", structure: "Downloading the paragraph organiser…"}[i.stage] || "Downloading the models…";
}
function dlSub(i) {
  if (i.stage === "ready" || i.stage === "bench") return "";
  if (i.stage === "runtime" && !i.got) return "Getting the engine…";
  const left = i.speed > 20e3 && !i.cached ? (i.total - i.got) / i.speed : 0;
  return `${T.fmtBytes(i.got)} of ${T.fmtBytes(i.total)}` + (i.speed > 20e3 && !i.cached ? ` · ${T.fmtBytes(i.speed)}/s` : "") + (left > 1 && left < 3600 ? ` · about ${left < 90 ? Math.round(left) + " s" : Math.round(left / 60) + " min"} left` : "");
}
function paintDownload(i, loading, frac) {
  const box = $("#p_dl"), grid = $("#p_grid"); if (!box) return;
  box.classList.toggle("on", !!(loading && i)); if (grid) grid.classList.toggle("loading", !!(loading && i)); if (!loading || !i) return;
  const fun = dlFun(i), fe = $("#p_fun"); if (fe.textContent !== fun) fe.textContent = fun;
  const chips = i.files.filter(f => f.size > 0).map(f => `<span class="dl-chip ${f.done ? "done" : f.stage === i.stage ? "run" : ""}">${f.done ? icon("check", "s") : ""}${esc(DL_NAMES[f.stage] || f.stage)}</span>`).join("");
  const ce = $("#p_chips"); if (ce.dataset.h !== chips) { ce.dataset.h = chips; ce.innerHTML = chips; }
}
/** Eases the shown percentage toward the real one, then trickles toward the next expected value (never past 92% of the
 *  next step, never 100 early) so the bar keeps moving between progress callbacks. */
let PVIEW = null;
function progressLoop() {
  if (PVIEW && PVIEW.raf) return;
  let lastT = performance.now();
  const tick = now => {
    const pe = $("#p_pct"), be = $("#p_bar");
    if (!PVIEW || !pe || !be) { if (PVIEW) PVIEW.raf = 0; return; }
    const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    const v = PVIEW, cap = v.running ? Math.min(99, v.target + (v.ahead || 0) * 0.92) : v.target;
    if (v.disp < v.target) v.disp += Math.max(0.05, (v.target - v.disp) * Math.min(1, dt * 6)); // ease in
    else if (v.disp > v.target && !v.running) v.disp = v.target;
    else if (v.running && v.disp < cap) v.disp += (cap - v.disp) * (1 - Math.exp(-dt / (v.tau || 3))); // trickle, slowing as it nears the cap
    v.disp = Math.min(v.disp, Math.max(cap, v.target));
    const shown = Math.floor(v.disp);
    if (pe.textContent !== shown + "%") pe.textContent = shown + "%";
    be.style.transform = `scaleX(${(v.disp / 100).toFixed(4)})`;   // transform, not width: no layout per frame
    if (!v.running && Math.abs(v.disp - v.target) < 0.01) { v.raf = 0; return; }
    v.raf = requestAnimationFrame(tick);
  };
  PVIEW.raf = requestAnimationFrame(tick);
}

/* ---------------------------------------------------------------- review & export */
let REVIEW = {mode: "side", zoom: 1, boxes: true, labels: false, cur: null, pane: "overlay", side: localStorage.getItem("thaocr.reviewSide") !== "0"};
/* Re-reading stored pages: one OCR at a time (a scan or a re-run), with progress in the sidebar pill. */
let RERUN = null;  // {key, pid, n, i, frac} while pages are read again
const ocrBusy = () => (JOB && JOB.status === "running") || !!RERUN;
const busyToast = () => toast("OCR is already running · wait for it to finish");
const STAGE_FRAC = {decode: 0.02, layout: 0.1, textdet: 0.25, rec: 0.35, font: 0.88, structure: 0.95};
async function rerun(d, label, silent) { toast("Running OCR" + (label ? " · " + label : "") + "…"); try { await ensureModels(); const blob = await T.db.imageBlob(d.page_id); if (!blob) throw new Error("page image missing");
    const res = await T.process(blob, st => { if (!RERUN) return; RERUN.frac = st.stage === "rec" && st.total ? 0.35 + 0.5 * st.done / st.total : (STAGE_FRAC[st.stage] ?? RERUN.frac); sidebar(); });
    if (!store.get(d.page_id)) return false;  // deleted while it was being read: it stays deleted
    res.page_id = d.page_id; const nd = summarize(res, d.filename, d.job, d.size); nd.created = d.created; for (const k of ["group", "group_name", "page_no", "page_count"]) if (d[k] != null) nd[k] = d[k]; await store.put(nd, res.image_blob); if (!silent) { toast("Done"); route(); } return true; } catch (e) { toast("Failed: " + e.message); return false; } }
/** Read pages of one document again, one after the other -> false if another OCR is running */
async function rerunPages(pages) {
  if (ocrBusy()) { busyToast(); return false; }
  const all = groupDocs(groupKey(pages[0])); RERUN = {key: groupKey(pages[0]), pid: pages[0].page_id, n: pages.length, i: 0, frac: 0}; sidebar(); markRerunButtons();
  let ok = true;
  try { for (const d of pages) { RERUN.i++; RERUN.frac = 0; sidebar(); if (!store.get(d.page_id)) continue; ok = (await rerun(d, all.length > 1 ? `page ${pageNo(d)} of ${all.length}` : "", true)) && ok; } }
  finally { RERUN = null; sidebar(); markRerunButtons(); }
  if (ok) toast("Done"); return true;
}
/** While OCR re-reads pages, the re-run buttons are disabled and their icon turns */
function markRerunButtons() { for (const b of view.querySelectorAll("#r_ocr, #r_rerun, [data-ocr]")) { b.disabled = !!RERUN; b.classList.toggle("busy", !!RERUN); } }
/* ---------------------------------------------------------------- full-size viewer */
function openLightbox(d, img, onClose) {
  if ($("#lightbox")) return;
  const page = d.result, el = document.createElement("div"); el.className = "lb"; el.id = "lightbox"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Full-size page");
  el.innerHTML = `<div class="lb-bar" role="toolbar" aria-label="Full-size view"><b>${esc(docTitle(d))}</b><span class="mut">${page.width} × ${page.height} px</span><div class="grow"></div>
      <button class="tool" data-a="out" title="Zoom out (−)" aria-label="Zoom out (−)">${icon("zoom-out", "s")}</button><button class="tool pct mono" data-a="toggle" title="Switch fit / 100%" aria-label="Switch fit / 100%"></button><button class="tool" data-a="in" title="Zoom in (+)" aria-label="Zoom in (+)">${icon("zoom-in", "s")}</button>
      <button class="tool" data-a="fit" title="Fit to screen (0)" aria-label="Fit to screen (0)">${icon("fit", "s")}</button>
      <span class="opts"><label class="small"><input type="checkbox" data-a="boxes" ${REVIEW.boxes ? "checked" : ""}> Boxes</label><label class="small"><input type="checkbox" data-a="labels" ${REVIEW.labels ? "checked" : ""}> Labels</label></span>
      <button class="tool" data-a="tab" title="Open image in a new tab" aria-label="Open image in a new tab">${icon("external", "s")}</button><button class="tool" data-a="dl" title="Download image" aria-label="Download image">${icon("download", "s")}</button><button class="tool" data-a="close" title="Close (Esc)" aria-label="Close (Esc)">${icon("x", "s")}</button></div>
    <div class="lb-body"><canvas></canvas></div><div class="lb-hint">Ctrl + scroll or double-click to zoom · Esc to close</div>`;
  const opener = document.activeElement; document.body.appendChild(el); document.body.style.overflow = "hidden"; $('[data-a="close"]', el).focus();
  const body = $(".lb-body", el), cv = $("canvas", el), pct = $(".pct", el); let zoom = 0, fitZ = 1; // 0 = fit
  const fitScale = () => Math.min((body.clientWidth - 48) / page.width, (body.clientHeight - 48) / page.height, 1);
  const cur = () => zoom || fitZ;
  const paint = () => drawOriginal(cv, img, page, {boxes: REVIEW.boxes, labels: REVIEW.labels, lines: REVIEW.boxes});
  const layout = (center) => { fitZ = fitScale(); const z = cur(); const w = page.width * z, h = page.height * z;
    cv.style.width = w + "px"; cv.style.height = h + "px"; cv.style.cursor = z > fitZ ? "grab" : "zoom-in"; pct.textContent = zoom ? Math.round(z * 100) + "%" : "Fit";
    body.classList.toggle("big", w > body.clientWidth || h > body.clientHeight);
    if (center) { body.scrollLeft = (w - body.clientWidth) * center[0]; body.scrollTop = (h - body.clientHeight) * center[1]; } };
  const setZoom = (z, at) => { // keep the point under the cursor fixed when zooming
    const r = body.getBoundingClientRect(), px = at ? (at.x - r.left + body.scrollLeft) / (page.width * cur()) : .5, py = at ? (at.y - r.top + body.scrollTop) / (page.height * cur()) : .5;
    zoom = z; layout(); const w = page.width * cur(), h = page.height * cur();
    body.scrollLeft = at ? px * w - (at.x - r.left) : (w - body.clientWidth) / 2; body.scrollTop = at ? py * h - (at.y - r.top) : (h - body.clientHeight) / 2; };
  const steps = [.25, .5, .75, 1, 1.5, 2, 3, 4];
  const step = (dir, at) => { const z = cur(), next = dir > 0 ? steps.find(x => x > z + .01) : [...steps].reverse().find(x => x < z - .01); if (next) setZoom(next, at); };
  const close = () => { document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); el.remove(); document.body.style.overflow = ""; if (opener && opener.isConnected && opener.focus) opener.focus(); if (onClose) onClose(); };
  const onKey = e => { if (e.key === "Escape") close(); else if (e.key === "+" || e.key === "=") step(1); else if (e.key === "-") step(-1); else if (e.key === "0") setZoom(0); else if (e.key === "1") setZoom(1); else return; e.preventDefault(); };
  const onResize = () => layout();
  document.addEventListener("keydown", onKey); window.addEventListener("resize", onResize);
  el.querySelector(".lb-bar").onclick = e => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
    if (a === "in") step(1); if (a === "out") step(-1); if (a === "fit") setZoom(0); if (a === "toggle") setZoom(zoom ? 0 : 1); if (a === "close") close();
    if (a === "tab") window.open(d.image_url, "_blank"); if (a === "dl") { const x = document.createElement("a"); x.href = d.image_url; x.download = d.filename; x.click(); } };
  el.querySelectorAll("input[data-a]").forEach(i => i.onchange = () => { REVIEW[i.dataset.a] = i.checked; paint(); });
  body.onclick = e => { if (e.target === body) close(); };
  cv.ondblclick = e => setZoom(zoom && zoom >= 1 ? 0 : (zoom ? Math.min(4, zoom * 2) : 1), {x: e.clientX, y: e.clientY});
  body.onwheel = e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); step(e.deltaY < 0 ? 1 : -1, {x: e.clientX, y: e.clientY}); };
  let drag = null; // drag to pan when zoomed in
  cv.onpointerdown = e => { if (cur() <= fitZ) return; drag = {x: e.clientX, y: e.clientY, l: body.scrollLeft, t: body.scrollTop, moved: false}; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; };
  cv.onpointermove = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; body.scrollLeft = drag.l - dx; body.scrollTop = drag.t - dy; };
  cv.onpointerup = cv.onpointercancel = e => { if (drag) { cv.releasePointerCapture(e.pointerId); drag = null; cv.style.cursor = "grab"; } };
  const start = () => { paint(); layout([.5, 0]); }; if (img.complete && img.naturalWidth) start(); else img.addEventListener("load", start, {once: true});
}

/* ---------------------------------------------------------------- zoom inside a pane (Processing, Select) */
const zoomTools = id => `<span class="ztools" id="${id}" role="group" aria-label="Zoom"><button class="tool" data-z="out" title="Zoom out (−)" aria-label="Zoom out" disabled>${icon("zoom-out", "s")}</button><span class="num small zpct">100%</span><button class="tool" data-z="in" title="Zoom in (+) · or Ctrl + scroll, pinch, double-click" aria-label="Zoom in" disabled>${icon("zoom-in", "s")}</button><button class="btn sm ghost" data-z="reset" title="Reset zoom · whole page (0)" disabled>${icon("fit", "s")}Reset</button></span>`;
/** Zoom and move a picture inside a pane. box = the pane (it scrolls), el = the picture, sized here at fit × zoom
 *  (fit = the whole picture in view, never above its own size); w, h = the picture's own size in pixels.
 *  Ctrl/⌘ + wheel or a trackpad pinch zooms at the pointer, two fingers pinch and move on touch screens,
 *  double-click zooms in and back, keys + − 0, and the zoomTools() buttons in bar.
 *  pan "drag": a zoomed picture follows a mouse drag. "keys": a left drag belongs to the page (Select draws boxes),
 *  so the picture moves with Space + drag, the middle button, the wheel or the scrollbars.
 *  state {z, fx, fy} (from onChange) restores an earlier zoom and position; onGesture() runs when a pinch starts. */
function zoomPane({box, el, bar, w, h, pan = "drag", state, onChange, onGesture}) {
  let z = 1, fit = 1, drag = null, pinch = null, space = false, pointing = false, lastW = 0, lastH = 0;
  const maxZ = () => Math.min(16, Math.max(4, 4 / fit));  // at least 4 × the whole page, and up to 400 % of the picture
  const clamp = v => Math.min(maxZ(), Math.max(1, v)), zoomed = () => z > 1.001;
  const ui = () => { if (!bar) return; $(".zpct", bar).textContent = Math.round(z * 100) + "%";
    $('[data-z="out"]', bar).disabled = $('[data-z="reset"]', bar).disabled = !zoomed(); $('[data-z="in"]', bar).disabled = z >= maxZ() - 0.001; };
  const layout = () => { // offsetWidth: the size without scrollbars, so showing them does not change the fit
    const s = getComputedStyle(box), aw = box.offsetWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), ah = box.offsetHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom);
    fit = Math.max(0.01, Math.min(1, aw / w, ah / h)); z = clamp(z);
    el.style.width = Math.floor(w * fit * z) + "px"; el.style.height = Math.floor(h * fit * z) + "px"; el.classList.add("zsized"); box.classList.toggle("zoomed", zoomed()); ui(); };
  const middle = () => { const r = box.getBoundingClientRect(); return [r.left + box.clientLeft + box.clientWidth / 2, r.top + box.clientTop + box.clientHeight / 2]; };
  const frac = (x, y) => { const r = el.getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; };
  const state_ = () => { const [x, y] = middle(), [fx, fy] = frac(x, y); return {z, fx, fy}; };
  const changed = () => { if (onChange) onChange(state_()); };
  /** zoom to nz with the picture point f (fractions) under the screen point x, y */
  const place = (nz, f, x, y) => { z = clamp(nz); layout(); const r = el.getBoundingClientRect(); box.scrollLeft += r.left + f[0] * r.width - x; box.scrollTop += r.top + f[1] * r.height - y; changed(); };
  const set = (nz, x, y) => { if (x == null) [x, y] = middle(); place(nz, frac(x, y), x, y); };  // keeps the point under x, y (default: the middle)
  const reset = () => set(1);
  if (bar) bar.onclick = e => { const b = e.target.closest("[data-z]"); if (!b) return; const a = b.dataset.z; if (a === "in") set(z * 1.5); if (a === "out") set(z / 1.5); if (a === "reset") reset(); };
  box.addEventListener("wheel", e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault();  // a trackpad pinch arrives as Ctrl + wheel
    const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1); set(z * Math.exp(-Math.max(-100, Math.min(100, d)) * 0.003), e.clientX, e.clientY); }, {passive: false});
  const onScrollbar = e => { const r = box.getBoundingClientRect(); return e.clientX - r.left >= box.clientLeft + box.clientWidth || e.clientY - r.top >= box.clientTop + box.clientHeight; };
  box.addEventListener("dblclick", e => { if (onScrollbar(e)) return; e.preventDefault(); if (zoomed()) reset(); else set(2.5, e.clientX, e.clientY); });
  // two fingers: zoom by their distance, move with their midpoint (one finger keeps scrolling, or drawing on Select)
  const two = t => ({x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2, d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1});
  box.addEventListener("touchstart", e => { if (e.touches.length !== 2) return; e.preventDefault(); const p = two(e.touches); pinch = {z0: z, d0: p.d, f: frac(p.x, p.y)}; if (onGesture) onGesture(); }, {passive: false});
  box.addEventListener("touchmove", e => { if (!pinch || e.touches.length !== 2) return; e.preventDefault(); const p = two(e.touches); place(pinch.z0 * p.d / pinch.d0, pinch.f, p.x, p.y); }, {passive: false});
  const endPinch = e => { if (e.touches.length < 2) pinch = null; }; box.addEventListener("touchend", endPinch); box.addEventListener("touchcancel", endPinch);
  box.addEventListener("gesturestart", e => e.preventDefault());  // Safari: no page zoom while pinching the picture
  // mouse: drag to move
  box.addEventListener("pointerdown", e => { if (e.pointerType === "touch" || onScrollbar(e)) return;
    if (!(e.button === 1 || (e.button === 0 && (space || (pan === "drag" && zoomed() && el.contains(e.target)))))) return;
    e.preventDefault(); e.stopPropagation();  // capture phase: the page underneath (drawing boxes) does not see it
    drag = {id: e.pointerId, x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop}; box.setPointerCapture(e.pointerId); box.classList.add("panning"); }, true);
  box.addEventListener("pointermove", e => { if (e.pointerType === "mouse") pointing = true; if (!drag || e.pointerId !== drag.id) return; box.scrollLeft = drag.l - (e.clientX - drag.x); box.scrollTop = drag.t - (e.clientY - drag.y); });
  const endDrag = e => { if (!drag || e.pointerId !== drag.id) return; drag = null; box.classList.remove("panning"); };
  box.addEventListener("pointerup", endDrag); box.addEventListener("pointercancel", endDrag); box.addEventListener("lostpointercapture", endDrag);
  box.addEventListener("mousedown", e => { if (drag || e.button === 1) e.preventDefault(); });  // no text selection, image drag or autoscroll
  box.addEventListener("scroll", changed, {passive: true});
  // keys, on the whole page while this pane is shown (not while typing); removed once the pane is gone
  const typing = t => t && t.closest && t.closest("input,textarea,select,[contenteditable]");
  const onKey = e => { if (!box.isConnected) return stop();
    if (e.type === "keyup") { if (e.key === " " && space) { space = false; box.classList.remove("grab"); } return; }
    if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey || $("#lightbox") || !$("#notice").classList.contains("hide")) return;
    if (e.key === "Tab") pointing = false;
    if (e.key === " ") { // Space moves the picture while the mouse is on the pane, unless Tab moved the focus since (Space then presses that button)
      if (pan === "drag" || !pointing || !box.matches(":hover")) return; space = true; box.classList.add("grab"); }
    else if (e.key === "+" || e.key === "=") set(z * 1.5); else if (e.key === "-" || e.key === "_") set(z / 1.5); else if (e.key === "0") reset(); else return;
    e.preventDefault(); };
  const onBlur = () => { space = false; box.classList.remove("grab"); };
  const ro = window.ResizeObserver ? new ResizeObserver(() => { if (!box.isConnected) return stop(); if (box.offsetWidth === lastW && box.offsetHeight === lastH) return;
    lastW = box.offsetWidth; lastH = box.offsetHeight; const [x, y] = middle(); place(z, frac(x, y), x, y); }) : null;
  function stop() { document.removeEventListener("keydown", onKey); document.removeEventListener("keyup", onKey); window.removeEventListener("blur", onBlur); if (ro) ro.disconnect(); }
  document.addEventListener("keydown", onKey); document.addEventListener("keyup", onKey); window.addEventListener("blur", onBlur);
  layout(); lastW = box.offsetWidth; lastH = box.offsetHeight; if (ro) ro.observe(box);
  if (state && state.z > 1.001) { const [x, y] = middle(); place(state.z, [state.fx, state.fy], x, y); }
  return {set, reset, get zoom() { return z; }, state: state_};
}

function renderReview(id) {
  const d = store.get(id); REVIEW.cur = id; if (REVIEW.key) { document.removeEventListener("keydown", REVIEW.key); REVIEW.key = null; }
  if (!d) { view.innerHTML = `<div class="head"><div class="grow"><h1>Document</h1></div></div><div class="card empty">This document is no longer in this browser. <a href="#/documents">Back to documents</a></div>`; return; }
  // one document = all pages of the same file (a PDF), stacked in reading order; a photo is a one-page document
  const pages = groupDocs(groupKey(d)), multi = pages.length > 1, byId = Object.fromEntries(pages.map(s => [s.page_id, s]));
  const linesOf = s => s.result.blocks.flatMap(b => (b.lines || []).filter(l => l.text).map(l => ({b, l, d: s})));
  const lows = pages.flatMap(s => linesOf(s).filter(x => x.l.confidence < LOW && !(s.reviewed || {})[lineKey(x.b, x.l)])).sort((a, b) => a.l.confidence - b.l.confidence);
  const [st, cls] = groupStatus(pages), kinds = {};
  for (const s of pages) for (const b of s.result.blocks) kinds[b.cls] = (kinds[b.cls] || 0) + 1;
  const extras = Object.entries(kinds).filter(([k]) => ["table", "stamp", "logo", "figure", "handwriting"].includes(k)).map(([k, v]) => `${v} ${(ROLE[k] || k).toLowerCase()}${v > 1 ? "s" : ""}`).join(" · ");
  const hasDoc = !!(window.DocView && pages.some(s => s.result.document)), regions = pages.reduce((a, s) => a + s.result.blocks.length, 0), nLines = pages.reduce((a, s) => a + s.lines, 0), nChars = pages.reduce((a, s) => a + s.chars, 0), totalMs = pages.reduce((a, s) => a + (s.timings.total_ms || 0), 0);
  const fonts = [...new Set(pages.flatMap(s => s.result.blocks.map(b => b.font && b.font.family)).filter(Boolean))].slice(0, 3), pdfTextPages = pages.filter(s => s.result.source === "pdf-text").length, conf = groupConf(pages);
  const pageLabel = (s, i, ocr) => multi ? `<div class="pglabel">Page ${i + 1}${s.result.source === "pdf-text" ? " · PDF text" : ""}${ocr ? ` · <button class="linkbtn" data-ocr="${s.page_id}" title="Read this page again with OCR">${s.result.source === "pdf-text" ? "OCR this page" : "OCR again"}</button>` : ""}</div>` : "";
  // the Text view: the same paragraphs as the Document view, list items with their marker, tables as small tables
  const textOut = s => { const bs = s.result.document && T.pipeline.composeBlocks ? T.pipeline.composeBlocks(s.result, {columnWidth: columnWidths(s.result)}) : null;
    if (bs) return bs.map(b => b.type === "table" ? `<div class="ttw"><table class="ttab${b.plain ? " plain" : ""}">${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div>`
      : `<div class="para ${b.type === "h" ? "hd " : ""}${b.align === "center" || b.align === "right" ? b.align : ""}">${b.type === "li" && b.marker ? esc(b.marker) + " " : ""}${(b.runs || [{text: b.text}]).map(r => r.bold ? `<b>${esc(r.text)}</b>` : esc(r.text)).join("")}</div>`).join("");
    const colW = columnWidths(s.result); return [...s.result.blocks].sort((a, b) => a.reading_order - b.reading_order).filter(b => (b.lines || []).some(l => l.text)).map(b => { const cw = colW(b.id); return `<div class="blk ${b.align || ""}"><div class="lbl">${esc(ROLE[b.cls] || b.cls)}</div>${b.table ? esc(blockTextMd(b)) : blockParas(b).map(p => `<div class="para"${p.level ? ` style="padding-left:${p.level * 2}em"` : ""}>${p.bullet ? esc(p.bullet) + " " : ""}${paraHtml(p, cw)}</div>`).join("")}</div>`; }).join(""); };
  const source = pdfTextPages === pages.length ? "PDF text · no OCR" : pdfTextPages ? `PDF text on ${pdfTextPages} / ${pages.length} pages` : (d.result.pdf_text && d.result.pdf_text.reason ? `OCR (PDF text: ${esc(d.result.pdf_text.reason)})` : "");
  const doubtful = pages.filter(s => s.result.source === "pdf-text" && s.result.pdf_text && s.result.pdf_text.broken > 0.01);
  const ocrLabel = pdfTextPages ? "Run OCR instead" : "Run OCR again", ocrTip = pdfTextPages ? "Ignore the PDF text and read the page images with OCR" : "Read the document again";
  const modes = [["side", "Split", "split"], ["text", "Text", "type"], ["original", "Original", "image"]];
  view.innerHTML = `
  <div class="head"><div class="grow"><a class="back" href="#/documents">${icon("arrow-left", "s")}Documents</a><h1 class="title-row">${esc(groupTitle(pages))} <span class="badge ${cls}"><span class="dot"></span>${st}</span></h1>
    <p>${[multi ? plural(pages.length, "page") : "", `${(conf * 100).toFixed(1)}% confidence`, lows.length ? `<span class="warn-t">${lows.length} to check</span>` : ""].filter(Boolean).join(" · ")}</p></div>
    <div class="tools"><div class="seg" id="r_mode" role="group" aria-label="View">${modes.map(([k, t, ic]) => `<button class="${REVIEW.mode === k ? "on" : ""}" data-m="${k}" aria-pressed="${REVIEW.mode === k}">${icon(ic, "s")}${t}</button>`).join("")}</div>
    ${REVIEW.side ? "" : `<button class="btn tip" id="r_side_open" data-tip="Lines to check" aria-label="Show lines to check">${icon("panel-right")}${lows.length ? `<span class="badge warn">${lows.length}</span>` : ""}</button>`}
    <button class="btn icon tip" id="r_ocr" data-tip="${ocrLabel}" aria-label="${ocrLabel}">${icon("refresh")}</button>
    <button class="btn" id="r_copy">${icon("copy")}Copy</button>
    <div class="rel"><button class="btn p" id="r_export" aria-haspopup="menu">${icon("download")}Export ${icon("chevron-down", "s")}</button></div></div></div>
  <div class="card review ${REVIEW.mode === "side" ? "" : REVIEW.mode} ${multi ? "" : "one"} ${REVIEW.side ? "" : "noside"}">
   ${multi ? `<div class="thumbs">${pages.map((s, i) => `<div class="th ${s.page_id === id ? "cur" : ""}" data-id="${s.page_id}" title="Page ${i + 1}" role="button" tabindex="0"><img src="${s.image_url}" alt="">${i + 1}</div>`).join("")}</div>` : ""}
   ${REVIEW.mode !== "text" ? `<div><div class="panehead"><span class="ph-t">${icon("image", "s")}Original</span><div class="grow"></div><button class="tool" id="r_zoomout" title="Zoom out" aria-label="Zoom out">${icon("zoom-out", "s")}</button><span class="num small">${Math.round(REVIEW.zoom * 100)}%</span><button class="tool" id="r_zoomin" title="Zoom in" aria-label="Zoom in">${icon("zoom-in", "s")}</button><button class="tool" id="r_full" title="Full size (F)" aria-label="Full size">${icon("expand", "s")}</button><span class="opts"><label class="tg"><input type="checkbox" id="r_boxes" ${REVIEW.boxes ? "checked" : ""}>Boxes</label><label class="tg"><input type="checkbox" id="r_labels" ${REVIEW.labels ? "checked" : ""}>Labels</label></span></div>
     <div class="panebody" id="r_orig">${pages.map((s, i) => `<div class="pagewrap" data-pid="${s.page_id}">${pageLabel(s, i, true)}<div class="view loading" data-pid="${s.page_id}" title="Open full size"><canvas data-pid="${s.page_id}"></canvas></div></div>`).join("")}</div></div>` : ""}
   ${REVIEW.mode === "side" ? `<div><div class="panehead"><div class="seg" id="r_pane" role="group" aria-label="Result view">${hasDoc ? `<button class="${REVIEW.pane === "document" ? "on" : ""}" data-p="document">Document</button>` : ""}<button class="${REVIEW.pane === "overlay" || !hasDoc ? "on" : ""}" data-p="overlay">Overlay</button></div><div class="grow"></div><span class="mut small">${icon("pencil", "s")} Click to edit · <span id="r_saved">Saved</span></span></div><div class="panebody" id="r_docwrap">${pages.map((s, i) => `<div class="pagewrap" data-pid="${s.page_id}">${pageLabel(s, i)}<div class="pgbody" data-pid="${s.page_id}"></div></div>`).join("")}</div></div>` : ""}
   ${REVIEW.mode === "text" ? `<div><div class="panehead"><span class="ph-t">${icon("type", "s")}Text</span><div class="grow"></div><span class="mut small">Reading order</span></div><div class="panebody white"><div class="textout" id="r_text">${pages.map((s, i) => (multi ? `<div class="lbl" style="margin:${i ? 28 : 0}px 0 10px">Page ${i + 1}</div>` : "") + textOut(s)).join("")}</div></div></div>` : ""}
   ${REVIEW.side ? `<div><div class="panehead"><span class="ph-t">To check</span><span class="badge ${lows.length ? "warn" : "ok"}">${lows.length}</span><div class="grow"></div><button class="tool" id="r_side_close" title="Close panel" aria-label="Close panel">${icon("x", "s")}</button></div>
    <div class="panebody white" style="max-height:none">
     <div id="r_lows">${lows.length ? lows.slice(0, 12).map((x, i) => `<div class="rev ${i === 0 ? "cur" : ""}" data-key="${lineKey(x.b, x.l)}" data-pid="${x.d.page_id}"><div class="rev-h"><span class="badge warn">${Math.round(x.l.confidence * 100)}%</span>${multi ? `<span>Page ${pageNo(x.d)}</span>` : ""}</div><div class="snip"><canvas data-key="${lineKey(x.b, x.l)}" data-pid="${x.d.page_id}"></canvas></div><input value="${esc(x.l.text)}" aria-label="Text of this line"><div class="acts"><button class="btn p sm" data-a="accept">${icon("check", "s")}Accept</button><button class="btn sm ghost" data-a="ignore">Ignore</button></div></div>`).join("") : `<div class="allgood">${icon("check-circle")}All lines look good</div>`}</div>
     ${lows.length ? `<button class="btn block" id="r_acceptall">${icon("check-circle")}Accept all</button>` : ""}
     <details class="facts"><summary>${icon("chevron-down", "s")}Details</summary>
     ${multi ? `<div class="kv"><span>Pages</span><b>${pages.length}</b></div>` : ""}
     <div class="kv"><span>Regions</span><b>${regions}${extras ? " · " + extras : ""}</b></div>
     <div class="kv"><span>Text</span><b>${plural(nLines, "line")} · ${nChars} chars</b></div>
     <div class="kv"><span>Fonts</span><b>${esc(fonts.join(", ") || "–")}</b></div>
     ${source ? `<div class="kv"><span>Source</span><b>${source}</b></div>` : ""}
     ${doubtful.length ? `<div class="note" style="margin:8px 0">${icon("alert")}<div>PDF text may be damaged${multi ? ` on page${doubtful.length > 1 ? "s" : ""} ${doubtful.map(s => pageNo(s)).join(", ")}` : ""}. Try <b>Run OCR instead</b>.</div></div>` : ""}
     <div class="kv"><span>Time</span><b>${fmtMs(totalMs)}</b></div></details>
     <div class="btnrow"><button class="btn sm" id="r_rerun" title="${ocrTip}">${icon("refresh", "s")}${ocrLabel}</button><button class="btn sm danger" id="r_del">${icon("trash", "s")}Delete</button></div></div></div>` : ""}</div>`;
  view.querySelectorAll("#r_mode button").forEach(b => b.onclick = () => { REVIEW.mode = b.dataset.m; renderReview(id); });
  for (const [sel, on] of [["#r_side_close", false], ["#r_side_open", true]]) { const b = view.querySelector(sel); if (b) b.onclick = () => { REVIEW.side = on; localStorage.setItem("thaocr.reviewSide", on ? "1" : "0"); renderReview(id); }; }
  // page strip: scroll both panes to that page
  let buildDocUpTo = null;  // set by the Document pane: builds the flowing pages up to a page so a jump lands on it
  const scrollToPage = pid => { if (buildDocUpTo) buildDocUpTo(pid); for (const el of view.querySelectorAll(`.pagewrap[data-pid="${pid}"]`)) el.scrollIntoView({block: "start", behavior: "smooth"}); view.querySelectorAll(".thumbs .th").forEach(t => t.classList.toggle("cur", t.dataset.id === pid)); REVIEW.cur = pid; };
  view.querySelectorAll(".thumbs .th").forEach(t => { t.onclick = () => scrollToPage(t.dataset.id); t.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); scrollToPage(t.dataset.id); } }; });
  const orig = $("#r_orig"); if (orig && multi && window.IntersectionObserver) { const io = new IntersectionObserver(es => { const top = es.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]; if (top) view.querySelectorAll(".thumbs .th").forEach(t => t.classList.toggle("cur", t.dataset.id === top.target.dataset.pid)); }, {root: orig, threshold: [0.25, 0.5, 0.75]}); orig.querySelectorAll(".pagewrap").forEach(el => io.observe(el)); }
  $("#r_copy").onclick = () => navigator.clipboard.writeText(groupText(pages)).then(() => toast("Copied"), () => toast("Copy blocked by the browser"));
  if ($("#r_rerun")) $("#r_rerun").onclick = () => rerunGroup(pages);
  $("#r_ocr").onclick = () => { if (ocrBusy()) { busyToast(); return; } if (!multi || confirm(`Run OCR on all ${pages.length} pages? This replaces the current text.`)) rerunGroup(pages); };
  view.querySelectorAll("[data-ocr]").forEach(b => b.onclick = async e => { e.stopPropagation(); const s = byId[b.dataset.ocr]; if (!(await rerunPages([s]))) return; afterRerun(groupDocs(groupKey(s)).concat([s])); if (!location.hash.startsWith("#/review/")) return; setTimeout(() => { for (const el of view.querySelectorAll(`.pagewrap[data-pid="${s.page_id}"]`)) el.scrollIntoView({block: "start"}); }, 50); });
  if ($("#r_del")) $("#r_del").onclick = async () => { if (confirm(multi ? `Delete this document and its ${pages.length} pages from this browser?` : "Delete this document from this browser?")) { await deleteGroup(pages); location.hash = "#/documents"; toast("Deleted"); } };
  $("#r_export").onclick = e => { e.stopPropagation(); if (document.querySelector("#r_export + .menu")) { closeMenus(); return; } closeMenus(); const m = document.createElement("div"); m.className = "menu"; m.setAttribute("role", "menu");
    m.innerHTML = `<button data-a="docx" role="menuitem">${icon("file")}Word (.docx)</button><button data-a="pdf" role="menuitem">${icon("file")}PDF (.pdf)</button><button data-a="txt" role="menuitem">${icon("list")}Text (.txt)</button><button data-a="json" role="menuitem">${icon("braces")}JSON</button><button data-a="png" role="menuitem">${icon("image")}Page image${multi ? "s" : ""}</button>`;
    $("#r_export").parentElement.appendChild(m); openMenu(m); m.onclick = ev => { const a = ev.target.closest("button")?.dataset.a; closeMenus(); const base = groupTitle(pages);
      if (a === "docx") exportDocx(pages); if (a === "pdf") exportPdf(pages); if (a === "txt") download(base + ".txt", groupText(pages), "text/plain;charset=utf-8");
      if (a === "json") download(base + ".json", JSON.stringify(multi ? pages.map(s => s.result) : d.result, null, 1), "application/json");
      if (a === "png") pages.forEach((s, i) => setTimeout(() => { const x = document.createElement("a"); x.href = s.image_url; x.download = multi ? `${base} page ${i + 1}.jpg` : s.filename; x.click(); }, i * 400)); }; };
  // page images + canvases
  const imgs = {}; for (const s of pages) { const im = new Image(); im.src = s.image_url; imgs[s.page_id] = im; }
  // Pages are painted only while near the viewport, at display resolution (a 100-page PDF must not hold 100 full
  // canvases in memory); the full-size view is the lightbox.
  const near = new Set(); let io = null;
  const sizeView = s => { const v = view.querySelector(`.view[data-pid="${s.page_id}"]`); if (!v) return 0; const page = s.result, w = Math.min(page.width, (v.parentElement.parentElement.clientWidth - 32)) * REVIEW.zoom; v.style.width = w + "px"; v.style.height = (w * page.height / page.width) + "px"; return w; };
  const paintPage = s => { const im = imgs[s.page_id], cv = view.querySelector(`.view canvas[data-pid="${s.page_id}"]`); if (!cv || !im || !im.complete || !im.naturalWidth) return; const page = s.result, w = sizeView(s);
    if (multi && !near.has(s.page_id)) { if (cv.width > 1) { cv.width = 1; cv.height = 1; } return; }
    const k = Math.min(1, (w * (window.devicePixelRatio || 1)) / page.width); drawOriginal(cv, im, page, {boxes: REVIEW.boxes, labels: REVIEW.labels, lines: REVIEW.boxes, scale: k}); cv.style.width = "100%"; cv.style.height = "100%"; cv.parentElement.classList.remove("loading"); };
  pages.forEach(sizeView);
  if (orig && multi && window.IntersectionObserver) { io = new IntersectionObserver(es => { for (const e of es) { const pid = e.target.dataset.pid; if (e.isIntersecting) near.add(pid); else near.delete(pid); paintPage(byId[pid]); } }, {root: orig, rootMargin: "150% 0px"}); orig.querySelectorAll(".view[data-pid]").forEach(el => io.observe(el)); }
  else pages.forEach(s => near.add(s.page_id));
  const paintSnips = () => { for (const c of view.querySelectorAll(".snip canvas")) { const s = byId[c.dataset.pid], im = imgs[c.dataset.pid]; if (!s || !im || !im.complete || !im.naturalWidth) continue; const page = s.result, [bid, lo] = c.dataset.key.split(":"); const b = page.blocks.find(x => x.id === bid), l = b && b.lines.find(x => String(x.reading_order) === lo); if (!l) continue;
      const pad = l.box.height * 0.3, sx = Math.max(0, l.box.x - pad), sy = Math.max(0, l.box.y - pad), sw = Math.min(page.width - sx, l.box.width + 2 * pad), sh = Math.min(page.height - sy, l.box.height + 2 * pad);
      c.width = Math.round(sw * 2); c.height = Math.round(sh * 2); c.getContext("2d").drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height); } };
  const paintAll = () => { pages.forEach(paintPage); paintSnips(); };
  for (const s of pages) { const im = imgs[s.page_id]; const v = view.querySelector(`.view[data-pid="${s.page_id}"]`); if (!s.image_url && v) v.innerHTML = `<div class="small" style="padding:40px 20px;text-align:center;color:#6b6b6b">Page image not stored · text still available</div>`;
    im.onload = () => { paintPage(s); paintSnips(); }; if (im.complete && im.naturalWidth) im.onload(); }
  if ($("#r_zoomin")) { $("#r_zoomin").onclick = () => { REVIEW.zoom = Math.min(3, REVIEW.zoom + 0.25); renderReview(id); }; $("#r_zoomout").onclick = () => { REVIEW.zoom = Math.max(0.5, REVIEW.zoom - 0.25); renderReview(id); };
    $("#r_boxes").onchange = e => { REVIEW.boxes = e.target.checked; paintAll(); }; $("#r_labels").onchange = e => { REVIEW.labels = e.target.checked; paintAll(); };
    const full = pid => { const s = byId[pid] || byId[REVIEW.cur] || d; openLightbox(s, imgs[s.page_id], () => { if ($("#r_boxes")) { $("#r_boxes").checked = REVIEW.boxes; $("#r_labels").checked = REVIEW.labels; } paintAll(); }); };
    $("#r_full").onclick = () => full(REVIEW.cur); view.querySelectorAll(".view[data-pid]").forEach(v => v.onclick = () => full(v.dataset.pid));
    REVIEW.key = e => { if (e.key.toLowerCase() === "f" && !(e.target.closest && e.target.closest("input,textarea,[contenteditable]")) && !$("#lightbox")) full(REVIEW.cur); };
    document.addEventListener("keydown", REVIEW.key); }
  const wrap = $("#r_docwrap");
  if (wrap) {
    const avail = Math.max(innerWidth < 861 ? 320 : 160, wrap.clientWidth - 32)  /* the page fits the pane's real width (no overflow); phones reflow */, rendered = new Set();
    const renderPage = s => { if (rendered.has(s.page_id)) return; rendered.add(s.page_id); const body = wrap.querySelector(`.pgbody[data-pid="${s.page_id}"]`), page = s.result; if (!body) return; body.style.minHeight = "";
    buildDocUpTo = pid => { const k = pages.findIndex(x => x.page_id === pid); pages.slice(0, k + 1).forEach(renderPage); };
      if (REVIEW.pane === "document" && window.DocView && page.document) body.appendChild(DocView.render(page, {flow: innerWidth < 861, columnWidth: columnWidths(page), scale: Math.min(1, avail / page.width), editable: true, reviewed: s.reviewed || {}, onLines: ch => applyLineChanges(s, ch)}));
      else { const dp = buildDocPage(s, (b, l, text) => applyEdit(s, b, l, text)); body.appendChild(dp); const fit = () => scaleToFit(body, dp, page.width, page.height); fit(); window.addEventListener("resize", fit, {once: true}); } };
    if (multi && window.IntersectionObserver) { // placeholders keep the scroll height; a page is built when it comes near
      for (const s of pages) { const body = wrap.querySelector(`.pgbody[data-pid="${s.page_id}"]`); if (body) body.style.minHeight = (Math.min(1, avail / s.result.width) * s.result.height) + "px"; }
      const dio = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { renderPage(byId[e.target.dataset.pid]); dio.unobserve(e.target); } }, {root: wrap, rootMargin: "100% 0px"}); wrap.querySelectorAll(".pgbody").forEach(el => dio.observe(el)); }
    else pages.forEach(renderPage);
    view.querySelectorAll("#r_pane button").forEach(b => b.onclick = () => { REVIEW.pane = b.dataset.p; renderReview(id); });
  }
  view.querySelectorAll(".rev").forEach(card => { const key = card.dataset.key, s = byId[card.dataset.pid], page = s.result, [bid, lo] = key.split(":"), b = page.blocks.find(x => x.id === bid), l = b.lines.find(x => String(x.reading_order) === lo);
    card.onclick = e => { view.querySelectorAll(".rev").forEach(x => x.classList.remove("cur")); card.classList.add("cur"); if (e.target.closest("button,input")) return;
      if (buildDocUpTo) buildDocUpTo(s.page_id);  // the Document view builds its pages as they come near
      const ln = view.querySelector(`.pgbody[data-pid="${s.page_id}"] .docpage .ln[data-key="${key}"]`) || view.querySelector(`.pgbody[data-pid="${s.page_id}"] .dv-page [data-k="${key}"]`);
      if (ln) { ln.scrollIntoView({block: "center", behavior: "smooth"}); focusAt(ln); } else if (multi) scrollToPage(s.page_id); };
    card.querySelector('[data-a="accept"]').onclick = () => { applyEdit(s, b, l, card.querySelector("input").value); renderReview(id); };
    card.querySelector('[data-a="ignore"]').onclick = () => { if (stale(s)) return; s.reviewed = s.reviewed || {}; s.reviewed[key] = "ignored"; syncDocument(s); store.put(s); renderReview(id); }; });
  if (RERUN) markRerunButtons();
  if ($("#r_acceptall")) $("#r_acceptall").onclick = () => { if (lows.some(x => stale(x.d))) return; for (const x of lows) { x.d.reviewed = x.d.reviewed || {}; x.d.reviewed[lineKey(x.b, x.l)] = "accepted"; } for (const s of new Set(lows.map(x => x.d))) { syncDocument(s); store.put(s); } renderReview(id); toast("All lines accepted"); };
}
/** the page object a handler holds was replaced by a re-run: show the new text instead of saving the old one */
function stale(d) { const cur = store.get(d.page_id); if (cur === d) return false; if (cur) { toast("This page was just read again · showing the new text"); if (location.hash.startsWith("#/review/")) route(); } return true; }  /* gone: deleted, nothing to save */
/** Put the caret at the start of a line: the Overlay's line box, or a line inside a Document view paragraph or cell */
function focusAt(el) {
  const ed = el.isContentEditable ? el.closest("[contenteditable=\"true\"]") || el : el; ed.focus({preventScroll: true});
  if (ed === el || !window.getSelection) return; const r = document.createRange(); r.setStart(el, 0); r.collapse(true); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
}
/** Document view edits, written back line by line (DocView maps a paragraph edit onto the lines it touched):
    {block, order, text} a line's new text (joined: it now holds the text of several scanned lines - reviewed, but not
    training data, see correctedLines); {block, order, bullet} a list marker; {block, cell: [row, col], text} text typed
    into an empty table cell, which becomes a new line of the table (the cell's box on the scan). -> [{order} | null] */
function applyLineChanges(d, changes) {
  if (stale(d)) return []; const res = [], touched = new Set(); d.reviewed = d.reviewed || {};
  for (const c of changes) {
    const b = d.result.blocks.find(x => x.id === c.block); res.push(null); if (!b) continue;
    if (c.cell) { const l = addCellLine(d, b, c.cell[0], c.cell[1], c.text); if (l) { res[res.length - 1] = {order: l.reading_order}; d.reviewed[lineKey(b, l)] = "edited"; touched.add(b); } continue; }
    const l = (b.lines || []).find(x => x.reading_order === c.order); if (!l) continue;
    if (c.bullet !== undefined) { if (l.bullet !== c.bullet) { l.bullet = c.bullet; touched.add(b); } continue; }
    if (c.text === l.text) continue;
    if (l.confidence_before == null) l.confidence_before = l.confidence;
    l.text = c.text; l.spans = []; l.confidence = Math.max(l.confidence, 0.99); d.reviewed[lineKey(b, l)] = c.joined || !c.text ? "joined" : "edited"; touched.add(b);
  }
  if (!touched.size) return res;
  syncDocument(d); for (const b of touched) b.text = blockTextMd(b);
  recount(d); store.put(d); const s = $("#r_saved"); if (s) s.textContent = "Saved just now";
  return res;
}
/** a new line for text typed into an empty table cell: the cell's box on the scan, listed in the cell (block and document) */
function addCellLine(d, b, ri, ci, text) {
  const t = b.table, row = t && t.rows[ri], cell = row && row.cells[ci]; if (!cell) return null;
  const n = t.cols.length, c0 = t.cols[Math.min(ci, n - 1)], c1 = t.cols[Math.min(ci + (cell.colspan || 1) - 1, n - 1)], x0 = c0.x0, x1 = Math.max(c1.x1, x0 + 4), y0 = row.y0, y1 = Math.max(row.y1, y0 + 4);
  const order = Math.max(0, ...(b.lines || []).map(l => l.reading_order)) + 1;
  const l = {box: {x: x0, y: y0, width: x1 - x0, height: y1 - y0}, quad: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], text, confidence: 1, score: 1, reading_order: order, indent_level: 0, indent: 0, tab: false, bullet: null, bullet_box: null, baseline: null, core_h: null, font: null, bold: false, spans: [], text_color: null, added: true};
  (b.lines = b.lines || []).push(l);
  const tables = [t]; for (const e of ((d.result.document || {}).elements || [])) if (e.type === "table" && e.block === b.id) { if (e.table && !tables.includes(e.table)) tables.push(e.table); if (e.lines && !e.lines.includes(order)) e.lines.push(order); }
  for (const tb of tables) { const c = tb.rows[ri] && tb.rows[ri].cells[ci]; if (c) { if (!(c.lines || []).includes(order)) c.lines = (c.lines || []).concat(order); c.text = text; } }
  return l;
}
/** Line edits (Accept, Ignore, typing in the Overlay) also update the structured document, so the Document view and the
    Word export show the corrected text and drop the "check" highlight of lines that were looked at. */
function syncDocument(d) {
  const page = d.result, doc = page.document; if (!doc || !doc.elements || !(T.pipeline && T.pipeline.paragraphRuns)) return;
  const blocks = Object.fromEntries(page.blocks.map(b => [b.id, b])), rev = d.reviewed || {};
  const cells = (b, table, byOrder) => { for (const r of table.rows) for (const c of r.cells) if ((c.lines || []).some(o => { const l = byOrder.get(o); return l && rev[lineKey(b, l)]; })) { const cl = c.lines.map(o => byOrder.get(o)).filter(l => l && l.text); c.text = cl.length >= 2 && cl.some(l => l.bullet) ? cl.map(l => (l.bullet ? l.bullet + " " : "") + l.text).join("\n") : cl.reduce((a, l) => T.pipeline.joinWrapped(a, l.text), ""); } };
  const fix = e => { const b = blocks[e.block]; if (!b || !(e.lines || []).length && !e.table) return; const byOrder = new Map((b.lines || []).map(l => [l.reading_order, l]));
    if (e.type === "table" && e.table) { cells(b, e.table, byOrder); if (b.table && b.table !== e.table) cells(b, b.table, byOrder); return; }
    const pl = e.lines.map(o => byOrder.get(o)).filter(l => l && l.text);
    e.runs = pl.length ? T.pipeline.paragraphRuns(pl) : []; e.text = e.runs.map(r => r.text).join(""); e.low = pl.some(l => l.confidence < LOW && !rev[lineKey(b, l)]);
    if (e.type === "list_item") { const fl = e.lines.map(o => byOrder.get(o)).find(Boolean); if (fl && fl.bullet != null) e.bullet = fl.bullet; } };
  const walk = e => { if (e.columns) e.columns.forEach(c => c.elements.forEach(walk)); else if (e.type === "list") e.items.forEach(fix); else fix(e); };
  doc.elements.forEach(walk);
}
function applyEdit(d, b, l, text) {
  if (stale(d)) return;
  const changed = text !== l.text; if (changed && l.confidence_before == null) l.confidence_before = l.confidence; l.text = text; if (changed) { l.spans = []; l.confidence = Math.max(l.confidence, 0.99); }
  b.text = blockTextMd(b); d.reviewed = d.reviewed || {}; d.reviewed[lineKey(b, l)] = changed ? "edited" : "accepted";
  syncDocument(d); recount(d); store.put(d); const s = $("#r_saved"); if (s) s.textContent = "Saved just now";
}
function recount(d) { const all = d.result.blocks.flatMap(x => x.lines || []).filter(x => x.text); d.chars = all.reduce((a, x) => a + x.text.length, 0); d.avg_conf = all.reduce((a, x) => a + x.confidence, 0) / Math.max(1, all.length); d.low = all.filter(x => x.confidence < LOW).length; }
function download(name, data, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], {type})); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

/* ---------------------------------------------------------------- Word and PDF export: export.js (window.ThaExport) */
async function exportFile(kind, docs) {
  toast(kind === "pdf" ? "Building PDF…" : "Building Word file…");
  try { await ThaExport[kind](docs, {title: docs.length > 1 ? groupTitle(docs) : docTitle(docs[0]), columnWidths}); toast("Downloaded"); }
  catch (e) { console.error(e); toast("Export failed: " + String(e.message || e).slice(0, 80)); }
}
const exportDocx = docs => exportFile("docx", docs), exportPdf = docs => exportFile("pdf", docs);

/* ---------------------------------------------------------------- documents / settings / help */
function renderDocuments() {
  const filter = q => store.docs.filter(d => !q || d.filename.toLowerCase().includes(q.toLowerCase()) || pageText(d.result).includes(q));
  const n = groups(store.docs).length;
  view.innerHTML = `<div class="head"><div class="grow"><h1>Documents</h1><p>${n ? `${plural(n, "document")} on this device` : "Nothing saved yet"}</p></div>
    <div class="tools doctools">${n ? `<label class="search">${icon("search", "s")}<input id="q" type="search" placeholder="Search name or text" aria-label="Search documents"></label><button class="btn danger" id="d_clear">${icon("trash")}Clear all</button>` : ""}<a class="btn p" href="#/scan">${icon("plus")}New scan</a></div></div>
    <div class="card" id="doclist">${docsTable(store.docs)}</div>
    ${n ? `<p class="fine">${icon("shield", "s")}Stored in this browser only, with no backup. Export what you need.</p>` : ""}`;
  wireDocsTable();
  if ($("#q")) $("#q").oninput = e => { const q = e.target.value.trim(); $("#doclist").innerHTML = docsTable(filter(q), !!q); wireDocsTable(); };
  if ($("#d_clear")) $("#d_clear").onclick = async () => {
    if (ocrBusy()) { busyToast(); return; }
    const m = groups(store.docs).length; if (!m) { renderDocuments(); return; }  // counted now: a scan may have finished since the list was drawn
    if (!confirm(`Delete ${m === 1 ? "1 document" : `all ${m} documents`} from this browser?\n\nExport anything you want to keep first. This cannot be undone.`)) return;
    await store.clear(); sidebar(); renderDocuments(); view.focus({preventScroll: true}); toast("All documents deleted"); };
}
/** the Hugging Face page of the model files (free to browse and download), from the configured download URL */
const modelsPage = () => { const m = /^https:\/\/huggingface\.co\/([^/]+\/[^/]+)\//.exec(T.config.modelBase || ""); return "https://huggingface.co/" + (m ? m[1] : "Thareah/ThaOCR-models"); };
async function renderSettings() {
  view.innerHTML = `<div class="head"><div class="grow"><h1>Settings</h1></div></div><div class="sk-page" aria-busy="true" aria-label="Loading settings">${skel(["96px"], 24)}${skel(["100%", "100%", "64%"], 40)}${skel(["128px"], 24)}${skel(["100%", "80%"], 40)}</div>`;
  await T.loadManifestSafe(); if (!RECO) await deviceCheck();
  const choice = chosenModels(), b = T.benchmarkStored(), tier = store.settings.tier || RECO.tier, tp = themePref();
  const stage = (k, title, sub) => { const opts = T.modelsFor(k); return `<div class="field"><label for="m_${k}">${title}</label><div class="sel"><select id="m_${k}" data-stage="${k}">${opts.map(m => `<option value="${esc(m.id)}" ${m.id === choice[k] ? "selected" : ""}>${esc(m.label || m.id)}${T.manifest.sizes && T.manifest.sizes[m.file] ? " · " + T.fmtBytes(T.manifest.sizes[m.file]) : ""}</option>`).join("")}</select></div><div class="small mut">${sub}</div></div>`; };
  const sr = await storageReport(); const bytes = Math.max(0, sr.usage - sr.models);
  const dev = [plural(DEVICE.threads, "thread"), DEVICE.memoryGB ? DEVICE.memoryGB + " GB" : "", DEVICE.webgpu ? "WebGPU" + (DEVICE.gpuName ? " (" + esc(DEVICE.gpuName) + ")" : "") : "no WebGPU", DEVICE.threadsOK ? "" : "one thread only", DEVICE.mobile ? "mobile" : ""].filter(Boolean).join(" · ");
  const opt = (v, cur, t) => `<option value="${v}" ${cur === v ? "selected" : ""}>${t}</option>`;
  // layout engines: layout models that give roles and reading order themselves (PP-DocLayout from PaddleOCR-VL)
  const sizeOf = m => (m && T.manifest.sizes && T.manifest.sizes[m.file]) || 0, engines = T.modelsFor("layout").filter(m => T.layoutGivesStructure(m.id)), engine = T.layoutGivesStructure(choice.layout) ? choice.layout : "";
  const ownBytes = sizeOf(T.spec(RECO.choice.layout)) + sizeOf(T.spec(RECO.choice.structure));
  view.innerHTML = `<div class="head"><div class="grow"><h1>Settings</h1><p>For this browser only.</p></div></div>
  ${ocrBusy() ? `<div class="note">${icon("info")}<div>OCR is running. Changes to models and stored data wait until it finishes.</div></div>` : ""}
  <div class="grid g-main"><div class="col">
   <div class="card pad"><h2>Appearance</h2>
    <div class="row-set"><div class="grow">Theme</div><div class="seg" id="s_theme" role="group" aria-label="Theme">${[["system", "System", "monitor"], ["light", "Light", "sun"], ["dark", "Dark", "moon"]].map(([k, t, ic]) => `<button type="button" data-v="${k}" class="${tp === k ? "on" : ""}" aria-pressed="${tp === k}">${icon(ic, "s")}${t}</button>`).join("")}</div></div></div>
   <div class="card pad"><h2>Performance</h2>
    <p class="small mut" style="margin:-6px 0 14px" title="${esc(RECO.reasons.join(" · "))}">${icon("cpu", "s")} ${dev}</p>
    <div class="field"><label>Model set</label><div class="tiers" id="s_tiers">${["high", "mid", "low"].map(t => `<button type="button" class="tier ${tier === t ? "on" : ""}" data-t="${t}" aria-pressed="${tier === t}" title="${TIER_TECH[t]}"><b>${TIER_LABEL[t]}</b><span>${TIER_SUB[t]}</span>${RECO.tier === t ? `<i class="rec">Recommended</i>` : ""}</button>`).join("")}</div></div>
    <div class="field"><label for="s_backend">Compute</label><div class="sel"><select id="s_backend">${opt("auto", store.settings.backend, `Automatic (${computeName("auto")})`)}${opt("webgpu", store.settings.backend, "GPU (WebGPU)")}${opt("wasm", store.settings.backend, "CPU (WebAssembly)")}</select></div></div>
    ${b ? `<div class="kv"><span>Speed</span><b title="Regions ${fmtMs(b.layoutMs)} · lines ${fmtMs(b.detMs)} · ${b.recMsPerLine.toFixed(0)} ms per text line · ${b.backend}">~${T.estimate(b, 40)} s per page</b></div>` : `<p class="small mut" style="margin:0">Speed is measured after the first load.</p>`}
    <div class="btnrow"><button class="btn sm" id="s_bench">${icon("refresh", "s")}Measure again</button><button class="btn sm" id="s_load">${icon("download", "s")}Load models now</button></div>
    <a class="linkrow" href="${esc(modelsPage())}" target="_blank" rel="noopener"><span class="ti">${icon("layers")}</span><span class="grow"><b>Free models on Hugging Face</b><span class="small mut">${esc(modelsPage().replace("https://huggingface.co/", ""))} · see and download every model</span></span>${icon("external", "s")}<span class="sr">(opens in a new tab)</span></a></div>
   <div class="card pad"><h2>Layout</h2>
    <div class="field"><label for="s_layout">Regions and structure</label><div class="sel"><select id="s_layout">${opt("", engine, `ThaOCR layout + structure models · ${T.fmtBytes(ownBytes)}`)}${engines.map(m => opt(m.id, engine, esc((m.label || m.id).replace(/\s*\(.*\)$/, "")) + (sizeOf(m) ? " · " + T.fmtBytes(sizeOf(m)) : ""))).join("")}</select></div><div class="small mut">${engine ? "PaddleOCR-VL's layout model finds the regions, their roles and the reading order; ThaOCR reads the text and the fonts. A large one-time download from PaddlePaddle on Hugging Face; adds up to 2 s per page (under 1 s on a GPU)." : "Pick a PaddleOCR-VL layout model to get regions, roles and reading order from it; ThaOCR then only reads the text and the fonts."} Applies to the next scan.</div></div>
    <div class="field" style="margin:0"><label for="s_rules">Page analysis</label><div class="sel"><select id="s_rules">${opt("rules", store.settings.rules !== false ? "rules" : "model", "Models + layout rules (recommended)")}${opt("model", store.settings.rules !== false ? "rules" : "model", "Models only")}</select></div><div class="small mut">Rules join paragraphs, tables and label columns. Applies to the next scan.</div></div></div>
   <details class="card adv"><summary><span class="grow"><b>Models</b><span class="small mut">Advanced · overrides the model set</span></span>${icon("chevron-down")}</summary><div class="adv-body">
    ${stage("layout", "Layout", "Paragraphs, tables, stamps, logos")}${stage("textdet", "Text lines", "Finds each line")}${stage("rec", "Recogniser", "Reads Khmer &amp; English · int8 is faster, fp32 more accurate")}${stage("font", "Fonts", "Typeface, weight and size")}${stage("structure", "Structure", "Paragraphs and reading order")}
    <button class="btn sm ghost" id="s_reset">${icon("undo", "s")}Use recommended</button></div></details></div>
   <div class="col"><div class="card pad"><h2>Storage</h2>
     <div class="kv"><span>Documents</span><b>${plural(store.docs.length, "page")} · ${fmtSize(bytes)}</b></div>
     <div class="kv"><span>Models</span><b>${sr.modelFiles ? `${plural(sr.modelFiles, "file")} · ${fmtSize(sr.models)}` : "None"}</b></div>
     <div class="kv"><span>Total</span><b>${sr.usage ? `${fmtSize(sr.usage)}${sr.quota ? ` of ${fmtSize(sr.quota)}` : ""}` : "Unknown"}</b></div>
     <div class="btnrow"><button class="btn sm" id="s_clear">${icon("trash", "s")}Delete documents</button><button class="btn sm" id="s_cache">${icon("x", "s")}Remove models</button></div></div>
   <div class="card pad"><h2>Improve the models</h2><p class="small mut" style="margin:-6px 0 14px">Your corrected lines are training data. Export and share them to retrain the recogniser. Nothing is sent automatically.</p><button class="btn" id="s_corr">${icon("download")}Export corrections (${correctedLines().length})</button></div>
   <div class="card pad danger"><h2>Reset</h2><p class="small mut" style="margin:-6px 0 14px">Removes all documents, models and settings from this browser.</p><button class="btn danger" id="s_wipe">${icon("trash")}Reset everything</button></div></div></div>`;
  view.querySelectorAll("#s_theme button").forEach(x => x.onclick = () => setTheme(x.dataset.v));
  $("#s_rules").onchange = e => { store.settings.rules = e.target.value === "rules"; store.save(); applyScale(); toast("Saved · applies to the next scan"); };
  $("#s_backend").onchange = e => { store.settings.backend = e.target.value; store.save(); resetModels(); renderSettings(); };
  view.querySelectorAll("#s_tiers .tier").forEach(t => t.onclick = () => { setTier(t.dataset.t); renderSettings(); });
  view.querySelectorAll("select[data-stage]").forEach(sel => sel.onchange = () => { if (sel.dataset.stage === "layout") { setLayoutModel(sel.value); renderSettings(); } else { store.settings.models = Object.assign({}, store.settings.models, {[sel.dataset.stage]: sel.value}); store.save(); resetModels(); } toast("Saved · loads on the next scan"); });
  $("#s_layout").onchange = e => { setLayoutModel(e.target.value); renderSettings(); toast("Saved · loads on the next scan"); };
  $("#s_reset").onclick = () => { store.settings.models = {}; store.settings.tier = null; store.settings.layout = null; store.save(); resetModels(); deviceCheck().then(renderSettings); };
  $("#s_bench").onclick = async () => { toast("Measuring…"); try { await ensureModels(); await T.benchmark(); renderSettings(); toast("Done"); } catch (e) { toast("Failed: " + e.message); } };
  $("#s_load").onclick = async () => { try { await ensureModels((m) => toast(m)); renderSettings(); } catch (e) { toast("Failed: " + e.message); } };
  $("#s_clear").onclick = async () => { if (confirm("Delete all documents from this browser? This cannot be undone.")) { await store.clear(); sidebar(); renderSettings(); toast("Documents deleted"); } };
  $("#s_cache").onclick = async () => { await T.clearModelCache(); localStorage.removeItem("thaocr.device.v1"); resetModels(); toast("Models removed"); renderSettings(); };
  $("#s_corr").onclick = exportCorrections;
  $("#s_wipe").onclick = async () => {
    if (!confirm("Reset ThaOCR in this browser?\n\nAll documents, edits, downloaded models and settings on this device will be removed. Export anything you want to keep first.\n\nThis cannot be undone.")) return;
    const b = $("#s_wipe"); b.disabled = true; b.textContent = "Resetting…";
    try { const before = await resetEverything();
      sessionStorage.setItem("thaocr.resetMsg", before.usage ? `Reset done · ${fmtSize(before.usage)} freed` : "Reset done"); }
    catch (e) { console.error(e); toast("Reset failed: " + e.message); b.disabled = false; return; }
    location.hash = "#/scan"; location.reload(); };
  // While a scan or re-run is running, changes that unload the models or remove data wait: they would break that run
  // ("models not loaded"). The theme and exporting corrections stay available.
  const guard = (el, ev) => { if (!el || !el[ev]) return; const h = el[ev]; el[ev] = e => { if (ocrBusy()) { toast("OCR is running · change this when it finishes"); renderSettings(); return; } return h.call(el, e); }; };
  ["#s_rules", "#s_backend", "#s_layout"].forEach(sel => guard($(sel), "onchange")); view.querySelectorAll("select[data-stage]").forEach(el => guard(el, "onchange"));
  view.querySelectorAll("#s_tiers .tier").forEach(el => guard(el, "onclick")); ["#s_reset", "#s_bench", "#s_load", "#s_clear", "#s_cache", "#s_wipe"].forEach(sel => guard($(sel), "onclick"));
}
/* ---------------------------------------------------------------- corrections -> training data */
function correctedLines() { const out = []; for (const d of store.docs) for (const b of d.result.blocks) for (const l of (b.lines || [])) { const k = lineKey(b, l); if ((d.reviewed || {})[k] === "edited" && l.text) out.push({d, b, l}); } return out; }
async function exportCorrections() {
  const items = correctedLines(); if (!items.length) { toast("No corrections yet"); return; }
  toast(`Packing ${plural(items.length, "line")}…`);
  const imgs = new Map(), rows = [];
  for (const {d, b, l} of items) {
    let im = imgs.get(d.page_id); if (!im) { im = new Image(); im.src = d.image_url; try { await im.decode(); } catch { continue; } imgs.set(d.page_id, im); }
    const pad = l.box.height * 0.25, sx = Math.max(0, l.box.x - pad), sy = Math.max(0, l.box.y - pad * 0.5), sw = Math.min(d.width - sx, l.box.width + 2 * pad), sh = Math.min(d.height - sy, l.box.height + pad);
    const c = document.createElement("canvas"); c.width = Math.round(sw); c.height = Math.round(sh); c.getContext("2d").drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height);
    rows.push({text: l.text, image_png_base64: c.toDataURL("image/png").split(",")[1], width: c.width, height: c.height, source: d.result.source || "ocr", block: b.cls, confidence_before: l.confidence_before ?? null, document: groupName(d), page: pageNo(d), page_id: d.page_id, line: l.reading_order});
  }
  const meta = {format: "thaocr-corrections/1", exported: new Date().toISOString(), lines: rows.length, note: "Each item is a line crop (PNG) with the text as corrected by the user. Grey-scale, height-normalise to 48 px and train the CRNN with training/rec."};
  download(`thaocr-corrections-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({meta, items: rows}), "application/json"); toast(`Exported ${plural(rows.length, "line")}`);
}

/* ---------------------------------------------------------------- storage footprint + full reset */
async function storageReport() {
  const r = {docs: store.docs.reduce((a, d) => a + (d.size || 0), 0), models: 0, modelFiles: 0, usage: 0, quota: 0};
  try { const est = await navigator.storage.estimate(); r.usage = est.usage || 0; r.quota = est.quota || 0; } catch { }
  try { const c = await caches.open("thaocr-models-v1"); for (const k of await c.keys()) { const m = await c.match(k); if (!m) continue; r.modelFiles++; const cl = +(m.headers.get("content-length") || 0); r.models += cl || (await m.blob()).size; } } catch { }
  return r;
}
async function resetEverything() {
  const before = await storageReport();
  try { await store.clear(); } catch (e) { console.warn(e); }
  try { await T.db.close(); await new Promise(res => { const q = indexedDB.deleteDatabase("thaocr"); q.onsuccess = q.onerror = q.onblocked = () => res(); setTimeout(res, 3000); }); } catch (e) { console.warn(e); }
  try { for (const k of await caches.keys()) if (k.startsWith("thaocr")) await caches.delete(k); } catch (e) { console.warn(e); }
  try { for (const k of Object.keys(localStorage)) if (k.startsWith("thaocr")) localStorage.removeItem(k); } catch (e) { console.warn(e); }
  try { sessionStorage.clear(); } catch { }
  resetModels();
  return before;
}
function resetModels() { LOADING = null; LOAD_LAST = null; for (const k of Object.keys(T.sessions)) { try { T.sessions[k].sess.release && T.sessions[k].sess.release(); } catch {} delete T.sessions[k]; } T.active = {}; sidebar(); }
function renderHelp() {
  const tile = (ic, t, p) => `<div class="tile"><div class="ti">${icon(ic)}</div><b>${t}</b><p>${p}</p></div>`;
  const keys = [["<kbd>Ctrl</kbd> <kbd>V</kbd>", "Paste an image or PDF"], ["<kbd>F</kbd>", "Full page view (review)"], ["<kbd>+</kbd> <kbd>−</kbd> <kbd>0</kbd>", "Zoom in, out, reset (page views)"], ["<kbd>Ctrl</kbd> + scroll", "Zoom at the pointer (or pinch)"], ["<kbd>Space</kbd> + drag", "Move a zoomed page (Select)"], ["<kbd>Esc</kbd>", "Close the full page view or menu"], ["<kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>S</kbd>", "Show or hide the sidebar"], ["<kbd>R</kbd> <kbd>Del</kbd>", "Rotate or delete the selected pages (PDF)"], ["<kbd>Alt</kbd> + arrows", "Move the selected pages (PDF)"], ["<kbd>Ctrl</kbd> <kbd>Z</kbd>", "Undo (PDF)"]];
  view.innerHTML = `<div class="head"><div class="grow"><h1>Help</h1><p>How to get clean text out of a page.</p></div></div>
  <div class="tiles">
   ${tile("shield", "Private", "Runs in your browser. Files are never uploaded. No account, no server.")}
   ${tile("folder", "Saved on this device", "Kept in this browser only. Clearing site data deletes them, so export to keep.")}
   ${tile("camera", "Better photos", "Flat page, even light, at least 1500 px wide or a 300 DPI scan.")}
   ${tile("file", "PDF files", "Pages with text are read exactly, without OCR. Scans use OCR. Wrong text? Use <b>Run OCR instead</b>.")}
   ${tile("pencil", "Check and edit", `Lines under ${Math.round(LOW * 100)}% confidence are highlighted. Click any text to fix it.`)}
   ${tile("download", "Export", "Word keeps headings, tables, fonts and images. Text and JSON too.")}
   ${tile("select", "Select", "Drag a box over part of a page to read and copy only that part. Zoom in for small text.")}
   ${tile("files", "PDF", "Merge PDFs, drag pages into order, rotate or delete them, split into parts or extract the pages you pick.")}
   ${tile("clock", "Speed", `<span id="help_dl" data-after=" Seconds per page on a laptop, longer on a phone.">The reading models download once, at the first scan. Seconds per page on a laptop, longer on a phone.</span>`)}
  </div>
  <div class="keys-sec"><h2>Keyboard shortcuts</h2><div class="keys">${keys.map(([k, t]) => `<span>${k}</span><span>${t}</span>`).join("")}</div></div>`;
  fillDownloadText();
}


/* ---------------------------------------------------------------- select: drag a box, read just that part, copy it */
// Files live only in this tab (nothing is saved). Text lines are detected once per image; each box then reads
// only the lines it covers (lines cut by the box are cut too), so a box is read in well under a second.
const SEL = {files: [], cur: -1, autoCopy: localStorage.getItem("thaocr.selAutoCopy") === "1"};
async function selAdd(list) {
  const add = [];
  for (const f of list) {
    if (T.pdf.isPdf(f)) { try { const doc = await T.pdf.open(f), n = doc.numPages, base = f.name.replace(/\.pdf$/i, "");
        for (let k = 1; k <= n; k++) add.push({name: n > 1 ? `${base} · page ${k}` : f.name, pdf: {doc, k, last: k === n}}); }
      catch (e) { toast("Can't open " + f.name); } }
    else if (f.type.startsWith("image/") || /\.(jpe?g|png|webp|heic|bmp|gif|tiff?)$/i.test(f.name)) add.push({name: f.name, file: f});
  }
  if (!add.length) return;
  for (const e of add) Object.assign(e, {id: Math.random().toString(36).slice(2), boxes: [], img: null, lines: null, thumb: null});
  SEL.files.push(...add); if (SEL.cur < 0 || location.hash !== "#/select") SEL.cur = SEL.files.length - add.length;
  if (location.hash !== "#/select") location.hash = "#/select"; else renderSelect();
}
async function selImage(f) {  // -> {canvas,width,height}, decoded once
  if (f.img) return f.img;
  if (!f.imgP) f.imgP = (async () => { const im = f.pdf ? await T.pdf.render(await f.pdf.doc.getPage(f.pdf.k), 2200) : await T.loadImage(f.file);
    const t = document.createElement("canvas"), s = 160 / Math.max(im.width, im.height); t.width = Math.round(im.width * s); t.height = Math.round(im.height * s); t.getContext("2d").drawImage(im.canvas, 0, 0, t.width, t.height);
    f.thumb = t.toDataURL("image/jpeg", 0.7); f.img = im; return im; })();
  return f.imgP;
}
async function selLines(f) {  // text lines of the whole page, detected once
  if (!f.linesP) f.linesP = (async () => { const hint = $("#s_hint"); if (!T.loaded() && hint) hint.innerHTML = `<span class="spin" style="vertical-align:-2px"></span> Loading models (first time only)…`;
    try { await ensureModels(); } finally { const h = $("#s_hint"); if (h) h.innerHTML = selHint(SEL.files[SEL.cur]); } applyScale(); const im = await selImage(f); const ls = await T.detectLines(im.canvas); return ls.map(l => Object.assign(l, {bbox: l.bbox || T.util.bboxOf(l.quad)})); })();
  try { return await f.linesP; } catch (e) { f.linesP = null; throw e; }
}
/** quad (tl,tr,br,bl) cut to the x range [x0,x1] along its top and bottom edges */
function cutQuad(q, x0, x1) {
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const at = (a, b, x) => { const dx = b[0] - a[0]; return Math.min(1, Math.max(0, dx ? (x - a[0]) / dx : 0)); };
  return [lerp(q[0], q[1], at(q[0], q[1], x0)), lerp(q[0], q[1], at(q[0], q[1], x1)), lerp(q[3], q[2], at(q[3], q[2], x1)), lerp(q[3], q[2], at(q[3], q[2], x0))];
}
async function selRead(f, box) {
  const t0 = performance.now(), im = await selImage(f), lines = await selLines(f), [x0, y0, x1, y1] = box.r;
  const picked = [];
  for (const l of lines) { const [a, b, c, d] = l.bbox, h = d - b, ov = Math.min(d, y1) - Math.max(b, y0), ox = Math.min(c, x1) - Math.max(a, x0);
    if (ov < 0.5 * h || ox < Math.min(0.6 * h, 0.5 * (c - a))) continue;            // most of the line height, and a real part of its width
    const cut = a < x0 - 0.15 * h || c > x1 + 0.15 * h; picked.push({quad: cut ? cutQuad(l.quad, Math.max(a, x0), Math.min(c, x1)) : l.quad, bbox: [Math.max(a, x0), b, Math.min(c, x1), d], h}); }
  // no detected line inside (a single word in a tight box, a logo text...): read the box itself as one line
  if (!picked.length) { const h = y1 - y0; if (h < 6 || x1 - x0 < 6) return Object.assign(box, {text: "", conf: 0, ms: 0, state: "done"}); picked.push({quad: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], bbox: [x0, y0, x1, y1], h, whole: true}); }
  // reading order: rows (centres close in y), left to right inside a row
  picked.sort((p, q) => (p.bbox[1] + p.bbox[3]) - (q.bbox[1] + q.bbox[3]));
  const rows = []; for (const p of picked) { const cy = (p.bbox[1] + p.bbox[3]) / 2, r = rows[rows.length - 1]; if (r && Math.abs(cy - r.cy) < 0.5 * Math.min(p.h, r.h)) r.items.push(p); else rows.push({cy, h: p.h, items: [p]}); }
  const order = rows.flatMap(r => r.items.sort((p, q) => p.bbox[0] - q.bbox[0]));
  const res = await T.recognize(order.map(p => T.cropLine(im.canvas, p.quad, 48)));
  let k = 0; const text = rows.map(r => r.items.map(() => (res[k++].text || "").trim()).filter(Boolean).join(r.items.length > 1 ? "\t" : "")).filter(Boolean).join("\n");
  const conf = res.length ? res.reduce((a, r) => a + r.confidence, 0) / res.length : 0;
  return Object.assign(box, {text, conf, lines: order.length, ms: performance.now() - t0, state: "done"});
}
function selCopy(text) { if (!text) { toast("Nothing to copy"); return; } navigator.clipboard.writeText(text).then(() => toast("Copied"), () => toast("Copy blocked by the browser")); }
const selHint = f => `${icon("select", "s")} Drag to select${f && f.zoom && f.zoom.z > 1.001 && !matchMedia("(pointer:coarse)").matches ? " · Space + drag to move" : ""}`;
function renderSelect() {
  const f = SEL.files[SEL.cur];
  view.innerHTML = `
  <div class="head"><div class="grow"><h1>Select</h1><p>Drag a box over text to read and copy it. Nothing is saved.</p></div>
    <div class="tools"><label class="tg" title="Copy each new result to the clipboard"><input type="checkbox" id="s_auto" ${SEL.autoCopy ? "checked" : ""}>Copy automatically</label>
      ${SEL.files.length ? `<button class="btn" id="s_resetall" title="Remove the image and all selections, then paste or add a new one">${icon("undo", "s")}Reset all</button><button class="btn p" id="s_add">${icon("plus")}Add files</button>` : ""}</div></div>
  ${!SEL.files.length ? `<div class="drop sel-empty" id="s_drop"><div class="ico">${icon("select", "l")}</div><div class="grow"><b>Drop files here</b><div class="small">Images or PDF · or paste with ${PT_KEY.v}</div></div>
    <div class="acts"><button class="btn p" id="s_browse">${icon("folder")}Choose files</button><button class="btn" id="s_cam">${icon("camera")}Camera</button></div></div>` : `
  <div class="sel-grid">
   <div class="sel-files card" id="s_files">${SEL.files.map((x, i) => `<button class="sel-file ${i === SEL.cur ? "cur" : ""}" data-i="${i}" title="${esc(x.name)}"><span class="th">${x.thumb ? `<img src="${x.thumb}" alt="">` : icon("image")}</span><span class="nm">${esc(x.name)}</span>${x.boxes.length ? `<span class="count">${x.boxes.length}</span>` : ""}<span class="rm" data-rm="${i}" title="Remove" aria-label="Remove">${icon("x", "s")}</span></button>`).join("")}</div>
   <div class="card sel-stage-card"><div class="panehead"><span class="ph-t">${esc(f.name)}</span><div class="grow"></div><span class="small mut" id="s_hint">${selHint(f)}</span>${zoomTools("s_zoom")}</div>
     <div class="stage sel-stage zoomable" id="s_drop"><div class="sel-page" id="s_page"><div class="sel-wait" id="s_wait" aria-busy="true" aria-label="Opening the file">${skel(["56%"], 24)}${skel(["100%", "92%", "96%", "72%", "88%", "100%", "64%"])}</div></div></div></div>
   <div class="sel-results" id="s_res"></div>
  </div>`}`;
  if ($("#s_resetall")) $("#s_resetall").onclick = () => { SEL.files = []; SEL.cur = -1; renderSelect(); toast("Reset · paste or add a new image"); };
  if ($("#s_add")) $("#s_add").onclick = () => pickFiles(selAdd); if ($("#s_browse")) { $("#s_browse").onclick = () => pickFiles(selAdd); $("#s_cam").onclick = () => pickFiles(selAdd, true); }
  $("#s_auto").onchange = e => { SEL.autoCopy = e.target.checked; localStorage.setItem("thaocr.selAutoCopy", SEL.autoCopy ? "1" : "0"); };
  if ($("#s_drop")) wireDrop($("#s_drop"), selAdd); clickToBrowse($(".drop#s_drop"), $("#s_browse"));
  if (!f) return;
  view.querySelectorAll(".sel-file").forEach(b => b.onclick = e => { const rm = e.target.closest("[data-rm]");
    if (rm) { const i = +rm.dataset.rm; SEL.files.splice(i, 1); SEL.cur = Math.min(SEL.cur >= i && SEL.cur > 0 ? SEL.cur - 1 : SEL.cur, SEL.files.length - 1); renderSelect(); return; }
    SEL.cur = +b.dataset.i; renderSelect(); });
  selResults(f);
  // thumbnails of files not decoded yet
  SEL.files.forEach((x, i) => { if (!x.thumb) selImage(x).then(() => { const b = view.querySelector(`.sel-file[data-i="${i}"] .th`); if (b && SEL.files[i] === x) b.innerHTML = `<img src="${x.thumb}" alt="">`; }).catch(() => { }); });
  selImage(f).then(im => { if (SEL.files[SEL.cur] !== f || !$("#s_page")) return; selMountPage(f, im); selLines(f).catch(e => toast("Models: " + e.message)); })
    .catch(e => { $("#s_wait").textContent = "Can't open this file: " + e.message; });
}
function selMountPage(f, im) {
  const page = $("#s_page"); page.innerHTML = ""; const c = im.canvas; c.className = "sel-canvas"; page.appendChild(c);
  const layer = document.createElement("div"); layer.className = "sel-layer"; page.appendChild(layer);
  const toImg = e => { const r = c.getBoundingClientRect(); return [Math.min(im.width, Math.max(0, (e.clientX - r.left) / r.width * im.width)), Math.min(im.height, Math.max(0, (e.clientY - r.top) / r.height * im.height))]; };
  const pctStyle = r => `left:${r[0] / im.width * 100}%;top:${r[1] / im.height * 100}%;width:${(r[2] - r[0]) / im.width * 100}%;height:${(r[3] - r[1]) / im.height * 100}%`;
  const draw = () => { layer.innerHTML = f.boxes.map((b, i) => `<div class="sel-box ${b.state} ${b.id === f.focus ? "focus" : ""}" data-id="${b.id}" style="${pctStyle(b.r)}"><span class="tag">${i + 1}</span>${b.state === "reading" ? '<span class="sweep"></span>' : ""}</div>`).join(""); };
  f.redraw = draw; draw();
  let start = null, live = null;
  const cancelDraw = () => { start = null; if (live) { live.remove(); live = null; } };
  // zoom: per file, kept while this tab lives; a two-finger pinch cancels the box being drawn
  f.zp = zoomPane({box: $("#s_drop"), el: page, bar: $("#s_zoom"), w: im.width, h: im.height, pan: "keys", state: f.zoom, onGesture: cancelDraw,
    onChange: st => { const was = !!(f.zoom && f.zoom.z > 1.001); f.zoom = st; if (was !== st.z > 1.001) { const h = $("#s_hint"); if (h && !h.querySelector(".spin")) h.innerHTML = selHint(f); } }});
  layer.ondblclick = e => { if (e.target.closest(".sel-box")) e.stopPropagation(); };  // double-click zooms, but not on a box
  layer.onpointerdown = e => { if (!e.isPrimary || start) { cancelDraw(); return; } if (e.button !== 0) return; const hit = e.target.closest(".sel-box"); if (hit) { selFocus(f, hit.dataset.id); return; }
    start = toImg(e); live = document.createElement("div"); live.className = "sel-box live"; layer.appendChild(live); layer.setPointerCapture(e.pointerId); e.preventDefault(); };
  layer.onpointermove = e => { if (!start) return; const p = toImg(e); live.setAttribute("style", pctStyle([Math.min(start[0], p[0]), Math.min(start[1], p[1]), Math.max(start[0], p[0]), Math.max(start[1], p[1])])); };
  layer.onpointerup = async e => { if (!start) return; const p = toImg(e), r = [Math.min(start[0], p[0]), Math.min(start[1], p[1]), Math.max(start[0], p[0]), Math.max(start[1], p[1])]; start = null; live.remove();
    const disp = c.getBoundingClientRect().width / im.width; if ((r[2] - r[0]) * disp < 8 || (r[3] - r[1]) * disp < 8) return;  // a click, not a drag
    const box = {id: Math.random().toString(36).slice(2), r, state: "reading", text: ""}; f.boxes.push(box); f.focus = box.id; draw(); selResults(f); selFileCount(f);
    try { await selRead(f, box); if (SEL.autoCopy && box.text) selCopy(box.text); }
    catch (err) { box.state = "failed"; box.err = err.message; }
    if (f.redraw) f.redraw(); selResults(f); };
  layer.onpointercancel = cancelDraw;
}
function selFileCount(f) { const i = SEL.files.indexOf(f), b = view.querySelector(`.sel-file[data-i="${i}"]`); if (!b) return; let c = b.querySelector(".count"); if (!c) { c = document.createElement("span"); c.className = "count"; b.insertBefore(c, b.querySelector(".rm")); } c.textContent = f.boxes.length || ""; }
function selFocus(f, id) { f.focus = id; if (f.redraw) f.redraw(); view.querySelectorAll(".sel-item").forEach(el => el.classList.toggle("focus", el.dataset.id === id)); const it = view.querySelector(`.sel-item[data-id="${id}"]`); if (it) it.scrollIntoView({block: "nearest", behavior: "smooth"}); }
function selResults(f) {
  const el = $("#s_res"); if (!el) return;
  const all = f.boxes.filter(b => b.state === "done" && b.text).map(b => b.text).join("\n\n");
  el.innerHTML = `<div class="card sel-reshead"><b class="grow">Selections${f.boxes.length ? ` · ${f.boxes.length}` : ""}</b>${f.boxes.length > 1 ? `<button class="btn sm" id="s_copyall">${icon("copy", "s")}Copy all</button>` : ""}${f.boxes.length ? `<button class="btn sm ghost icon" id="s_clear" title="Remove all boxes" aria-label="Remove all boxes">${icon("trash", "s")}</button>` : ""}</div>
   ${f.boxes.length ? f.boxes.map((b, i) => `<div class="card sel-item ${b.id === f.focus ? "focus" : ""}" data-id="${b.id}">
      <div class="sel-ih"><span class="tag">${i + 1}</span><span class="small mut grow">${b.state === "reading" ? "Reading…" : b.state === "failed" ? "Failed" : `${plural(b.lines || 0, "line")} · ${Math.round((b.conf || 0) * 100)}% · ${fmtMs(b.ms || 0)}`}</span>
        <button class="btn sm" data-copy="${b.id}" ${b.state !== "done" ? "disabled" : ""}>${icon("copy", "s")}Copy</button><button class="btn sm ghost icon" data-del="${b.id}" title="Remove" aria-label="Remove selection ${i + 1}">${icon("x", "s")}</button></div>
      ${b.state === "reading" ? `<div class="sel-skel"><i></i><i></i><i></i></div>` : b.state === "failed" ? `<div class="small" style="color:var(--bad)">${esc(b.err || "")}</div>` : `<textarea class="sel-text" data-id="${b.id}" rows="${Math.min(10, Math.max(2, (b.text.match(/\n/g) || []).length + 1))}" spellcheck="false" placeholder="No text found" aria-label="Text of selection ${i + 1}">${esc(b.text)}</textarea>`}</div>`).join("")
     : `<div class="card sel-hint">${icon("select", "l")}<span>Draw a box on the page.<br>The text appears here.</span></div>`}`;
  const byId = id => f.boxes.find(b => b.id === id);
  el.querySelectorAll("[data-copy]").forEach(b => b.onclick = () => selCopy(byId(b.dataset.copy).text));
  el.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { f.boxes = f.boxes.filter(x => x.id !== b.dataset.del); if (f.redraw) f.redraw(); selResults(f); selFileCount(f); });
  el.querySelectorAll(".sel-text").forEach(t => t.oninput = () => { byId(t.dataset.id).text = t.value; });
  el.querySelectorAll(".sel-item").forEach(it => it.onmouseenter = () => { if (f.focus !== it.dataset.id) { f.focus = it.dataset.id; if (f.redraw) f.redraw(); } });
  if ($("#s_copyall")) $("#s_copyall").onclick = () => selCopy(f.boxes.filter(b => b.state === "done" && b.text).map(b => b.text).join("\n\n"));
  if ($("#s_clear")) $("#s_clear").onclick = () => { f.boxes = []; if (f.redraw) f.redraw(); selResults(f); selFileCount(f); };
  void all;
}

/* ---------------------------------------------------------------- PDF (#/pdf): merge, reorder, rotate, split and extract PDF pages */
// Pages live only in this tab (nothing is saved). A card is {id, s: its source PDF, i: page index there, rot: extra turn
// in degrees}; the id stays with the page through moves, so the selection and the split cuts follow it. pdftools.js copies
// the chosen pages into a new file with pdf-lib, so text, fonts and images come out exactly as they went in.
const PT = {srcs: [], pages: [], sel: new Set(), anchor: null, focus: null, undo: [], redo: [], split: null, splitMem: null, opening: 0, busy: "", busyText: "", noClick: false, gen: 0, dragCancel: null};
const PTQ = {list: [], busy: 0, io: null, near: new Set()};  // thumbnails: queue, observer, cards near the screen
const PT_KEY = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || "") ? {a: "⌘A", v: "⌘V", z: "⌘Z", y: "⇧⌘Z"} : {a: "Ctrl+A", v: "Ctrl+V", z: "Ctrl+Z", y: "Ctrl+Y"};
const ptId = () => Math.random().toString(36).slice(2, 10);
const ptStem = n => String(n || "document").replace(/\.pdf$/i, "");
const ptIdx = id => PT.pages.findIndex(p => p.id === id);
const ptMulti = () => PT.pages.some(p => p.s !== PT.pages[0].s);
const ptSelPages = () => PT.pages.filter(p => PT.sel.has(p.id));
const ptUndoHint = () => matchMedia("(pointer:fine)").matches ? ` · ${PT_KEY.z} to undo` : "";
const ptPick = () => pickFiles(ptAdd, false, "application/pdf,.pdf");
function ptName(tail, ext = "pdf") {
  const s = PT.pages.length ? PT.pages[0].s : PT.srcs[0], base = ptStem(s && s.name).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 90) || "document";
  return `${base} (${tail.length > 60 ? tail.slice(0, 59) + "…" : tail}).${ext}`;
}

async function ptAdd(list) {
  const files = [...list], pdfs = files.filter(f => T.pdf.isPdf(f));
  if (pdfs.length < files.length) toast(pdfs.length ? `${plural(files.length - pdfs.length, "file")} skipped · PDF files only` : "Only PDF files can be added here · photos go to Scan");
  if (!pdfs.length) return;
  const gen = PT.gen; PT.opening += pdfs.length;
  if (location.hash !== "#/pdf") location.hash = "#/pdf"; else ptSync();
  for (const f of pdfs) {
    let doc = null, msg = "";
    try {
      doc = await T.pdf.open(f);
      const s = {id: ptId(), name: f.name, doc, bytes: doc.__bytes, n: doc.numPages, color: PT.srcs.length % 6, thumbs: [], want: new Set()};
      if (await ThaPdfTools.locked(s)) msg = `${f.name} is protected · remove the protection to edit it here`;
      else if (gen === PT.gen) { PT.undo.push(ptSnap()); PT.redo = []; PT.srcs.push(s); for (let i = 0; i < s.n; i++) PT.pages.push({id: ptId(), s, i, rot: 0}); doc = null; }
    } catch (e) { console.warn(e); msg = e && e.name === "PasswordException" ? `${f.name} needs a password · it can't be opened here` : `Can't open ${f.name}`; }
    if (doc) T.pdf.close(doc); if (msg) toast(msg);
    if (gen === PT.gen) { PT.opening--; ptSync(true); }
  }
}
function ptReset() {
  if (PT.pages.length && !confirm("Remove all PDF files? Pages you have not downloaded are lost.")) return;
  for (const s of PT.srcs) { T.pdf.close(s.doc); for (const u of s.thumbs) if (u && u !== "x") URL.revokeObjectURL(u); s._lib = null; }
  Object.assign(PT, {srcs: [], pages: [], sel: new Set(), anchor: null, focus: null, undo: [], redo: [], split: null, splitMem: null, opening: 0, gen: PT.gen + 1});
  PTQ.list = []; renderPdf();
}

/* history: a snapshot is the page list (copies), so undo restores order, rotation and deleted pages */
const ptSnap = () => ({pages: PT.pages.map(p => ({...p}))});
function ptDo(fn) { const snap = ptSnap(); fn(); PT.undo.push(snap); if (PT.undo.length > 100) PT.undo.shift(); PT.redo = []; ptSync(true); }
function ptUndo(redo) {
  const snap = (redo ? PT.redo : PT.undo).pop(); if (!snap) return;
  (redo ? PT.undo : PT.redo).push(ptSnap()); PT.pages = snap.pages;
  const ids = new Set(PT.pages.map(p => p.id)); PT.sel = new Set([...PT.sel].filter(id => ids.has(id))); ptSync(true);
}
function ptRotate(ids, deg) { if (!ids.length) return; const set = new Set(ids); ptDo(() => { for (const p of PT.pages) if (set.has(p.id)) p.rot = (p.rot + deg + 360) % 360; }); }
function ptDelete(ids) {
  if (!ids.length) return; const set = new Set(ids), k = Math.min(...ids.map(ptIdx).filter(x => x >= 0)), inGrid = !!(document.activeElement && document.activeElement.closest(".pt-card"));
  ptDo(() => { PT.pages = PT.pages.filter(p => !set.has(p.id)); for (const id of ids) PT.sel.delete(id); const next = PT.pages[Math.min(k, PT.pages.length - 1)]; PT.focus = next ? next.id : null; });
  toast(`Deleted ${plural(ids.length, "page")}${ptUndoHint()}`); if (inGrid) ptFocusCard(PT.focus);
}
/** move the pages ids (kept in their order) to stand before the page now at index `to` (PT.pages.length = the end) */
function ptMoveTo(ids, to) {
  const set = new Set(ids), next = [...PT.pages.slice(0, to).filter(p => !set.has(p.id)), ...PT.pages.filter(p => set.has(p.id)), ...PT.pages.slice(to).filter(p => !set.has(p.id))];
  if (next.every((p, k) => p === PT.pages[k])) return false;
  ptDo(() => { PT.pages = next; }); return true;
}
/** Alt + arrow: the selection (or this page) one place (or one row) earlier or later */
function ptNudge(id, step) {
  const ids = PT.sel.has(id) ? ptSelPages().map(p => p.id) : [id], ks = ids.map(ptIdx), n = PT.pages.length;
  const to = step < 0 ? Math.max(0, Math.min(...ks) + step) : Math.min(n, Math.max(...ks) + 1 + step);
  if (ptMoveTo(ids, to)) ptFocusCard(id);
}
function ptSelect(id, range) {
  const a = PT.anchor ? ptIdx(PT.anchor) : -1;
  if (range && a >= 0) { const b = ptIdx(id); for (let k = Math.min(a, b); k <= Math.max(a, b); k++) PT.sel.add(PT.pages[k].id); }
  else { if (PT.sel.has(id)) PT.sel.delete(id); else PT.sel.add(id); PT.anchor = id; }
  PT.focus = id; ptSync();
}
function ptFocusCard(id) { const el = id && $(`#pt_grid [data-id="${id}"] .pt-pg`); if (el) el.focus(); }
function ptCols(grid) { const c = grid.children; if (!c.length) return 1; let n = 0; while (n < c.length && c[n].offsetTop === c[0].offsetTop) n++; return Math.max(1, n); }

/* split: cuts between pages (a cut after a page ends a part), or typed page ranges (one PDF per range) */
function ptParts() {
  const sp = PT.split, n = PT.pages.length; if (!sp) return {parts: []};
  const of = nums => ({nums, pages: nums.map(k => PT.pages[k - 1])});
  if (sp.mode === "ranges") { if (!sp.ranges.trim()) return {parts: [], err: ""}; try { return {parts: ThaPdfTools.parseRanges(sp.ranges, n).map(of)}; } catch (e) { return {parts: [], err: e.message}; } }
  const parts = []; let cur = [];
  PT.pages.forEach((p, k) => { cur.push(k + 1); if (sp.cuts.has(p.id) && k < n - 1) { parts.push(cur); cur = []; } });
  if (cur.length) parts.push(cur); return {parts: parts.map(of)};
}

/* saving */
const ptBuild = pages => ThaPdfTools.build(pages.map(p => ({src: p.s, i: p.i, rot: p.rot})), {title: ptStem(pages[0].s.name)});
async function ptRun(kind, fn) {
  if (PT.busy) return; PT.busy = kind; ptSync();
  try { await fn(); } catch (e) { console.error(e); toast("Couldn't make the PDF · " + String((e && e.message) || e).slice(0, 90)); }
  finally { PT.busy = ""; PT.busyText = ""; ptSync(); }
}
function ptSave() {
  const ps = PT.pages.slice(); if (!ps.length) return;
  ptRun("save", async () => { const bytes = await ptBuild(ps); download(ptName(ps.some(p => p.s !== ps[0].s) ? "merged" : "edited"), bytes, "application/pdf"); toast("Downloaded"); });
}
function ptExtract() {
  const ps = ptSelPages(); if (!ps.length) return; const nums = ps.map(p => ptIdx(p.id) + 1);
  ptRun("extract", async () => { download(ptName(`page${nums.length > 1 ? "s" : ""} ${ThaPdfTools.fmtRanges(nums, ",")}`), await ptBuild(ps), "application/pdf"); toast(`Downloaded ${plural(ps.length, "page")}`); });
}
function ptSplitGo() {
  const {parts} = ptParts(); if (!parts.length) return;
  ptRun("split", async () => {
    const files = [];
    for (let k = 0; k < parts.length; k++) { PT.busyText = `Saving ${k + 1} of ${parts.length}…`; ptSplitSum(); files.push({name: ptName(`part ${k + 1}, page${parts[k].nums.length > 1 ? "s" : ""} ${ThaPdfTools.fmtRanges(parts[k].nums, ",")}`), data: await ptBuild(parts[k].pages)}); }
    if (files.length === 1) download(files[0].name, files[0].data, "application/pdf"); else download(ptName("split", "zip"), ThaPdfTools.zip(files), "application/zip");
    toast(files.length > 1 ? `Downloaded ${files.length} PDFs in one .zip` : "Downloaded");
  });
}
/** OCR: the selected pages (or all) go to Scan as one PDF */
function ptOcr() {
  const ps = PT.sel.size ? ptSelPages() : PT.pages.slice(); if (!ps.length) return;
  const name = PT.sel.size ? ptName(`page${ps.length > 1 ? "s" : ""} ${ThaPdfTools.fmtRanges(ps.map(p => ptIdx(p.id) + 1), ",")}`) : ptName("edited");
  ptRun("ocr", async () => { const bytes = await ptBuild(ps); await addAndShow([new File([bytes], name, {type: "application/pdf"})]); toast("Added to Scan · press Start OCR"); });
}

/* thumbnails: rendered by pdf.js when a card comes near the screen, two at a time, kept per source page */
function ptWant(p) { const s = p.s; if (s.thumbs[p.i] || s.want.has(p.i)) return; s.want.add(p.i); PTQ.list.push(p); ptPump(); }
function ptPump() {
  while (PTQ.busy < 2 && PTQ.list.length) {
    const p = PTQ.list.shift(), s = p.s;
    if (!$("#pt_grid") || !PT.srcs.includes(s) || !PTQ.near.has(p.id)) { s.want.delete(p.i); continue; }  // asked again when it comes back into view
    PTQ.busy++;
    ptThumb(s, p.i).then(u => { if (PT.srcs.includes(s)) s.thumbs[p.i] = u; else URL.revokeObjectURL(u); }, e => { console.warn("thumbnail", e); s.thumbs[p.i] = "x"; })
      .finally(() => { s.want.delete(p.i); PTQ.busy--; ptShowThumb(s, p.i); ptPump(); });
  }
}
async function ptThumb(s, i) {
  const page = await s.doc.getPage(i + 1);
  try { const r = await T.pdf.render(page, Math.round(200 * Math.min(2, window.devicePixelRatio || 1))), b = await new Promise(res => r.canvas.toBlob(res, "image/jpeg", 0.85));
    r.canvas.width = r.canvas.height = 0; if (!b) throw new Error("no thumbnail"); return URL.createObjectURL(b); }
  finally { page.cleanup(); }
}
function ptShowThumb(s, i) { const grid = $("#pt_grid"); if (!grid) return; for (const p of PT.pages) if (p.s === s && p.i === i) { const el = grid.querySelector(`[data-id="${p.id}"]`); if (el) ptPaintThumb(el, p); } }
function ptPaintThumb(el, p) {
  const u = p.s.thumbs[p.i], th = el.querySelector(".pt-th"); if (!u || th._u === u) return; th._u = u;
  th.innerHTML = u === "x" ? `<span class="pt-bad" title="This page can't be shown">${icon("alert")}</span>` : `<img src="${u}" alt="" draggable="false">`;
}

/* page */
function renderPdf() {
  if (PTQ.io) PTQ.io.disconnect(); PTQ.io = null; PTQ.near.clear();
  if (!PT.srcs.length && !PT.opening) {
    view.innerHTML = `
    <div class="head"><div class="grow"><h1>PDF</h1><p>Merge, reorder, rotate and split PDF pages, right in your browser.</p></div></div>
    <div class="drop pt-drop" id="pt_drop"><div class="ico">${icon("files", "l")}</div><div class="grow"><b>Drop PDF files here</b><div class="small">One or more PDFs · or paste with ${PT_KEY.v}</div></div>
      <div class="acts"><button class="btn p" id="pt_browse">${icon("folder")}Choose PDF files</button></div></div>
    <div class="pt-feats">
     <div class="pt-feat">${icon("layers")}<div><b>Merge</b><span>Add several PDFs and save them as one file</span></div></div>
     <div class="pt-feat">${icon("grid")}<div><b>Organize</b><span>Drag pages into order, rotate or delete them</span></div></div>
     <div class="pt-feat">${icon("scissors")}<div><b>Split and extract</b><span>Cut into several PDFs or save the pages you pick</span></div></div>
    </div>
    <p class="fine">${icon("shield", "s")}Files never leave this device. Nothing is saved here, so download what you need.</p>`;
    wireDrop($("#pt_drop"), ptAdd); $("#pt_browse").onclick = ptPick; clickToBrowse($("#pt_drop"), $("#pt_browse"));
    return;
  }
  view.innerHTML = `
  <div class="head"><div class="grow"><h1>PDF</h1><p>${matchMedia("(pointer:coarse)").matches ? "Tap pages to select them · press and hold to move one" : "Click pages to select them · drag to reorder"} · nothing is uploaded.</p></div>
    <div class="tools"><button class="btn ghost" id="pt_reset" title="Remove all files and start again">${icon("x", "s")}Clear</button><button class="btn" id="pt_add">${icon("plus")}Add PDF</button><button class="btn p" id="pt_save"></button></div></div>
  <div class="pt-files" id="pt_files"></div>
  <div class="card pt-bar" id="pt_bar" role="group" aria-label="Page tools"></div>
  <div class="pt-stage" id="pt_stage"><div class="pt-grid" id="pt_grid" role="list" aria-label="Pages"></div>
    <div class="empty hide" id="pt_none"><div class="ico">${icon("file", "l")}</div><b>No pages left</b><span>Undo, or add a PDF.</span></div><div class="pt-ins hide" id="pt_ins"></div></div>
  <p class="fine">${icon("shield", "s")}Pages never leave this device. Nothing is saved here, so download when you're done.</p>`;
  $("#pt_reset").onclick = ptReset; $("#pt_add").onclick = ptPick; $("#pt_save").onclick = ptSave;
  $("#pt_files").onclick = e => { const b = e.target.closest("button"); if (!b) return; const s = PT.srcs.find(x => x.id === (b.dataset.rm || b.dataset.pick)); if (!s) return;
    if (b.dataset.rm) { ptDo(() => { PT.pages = PT.pages.filter(p => p.s !== s); PT.sel = new Set(ptSelPages().map(p => p.id)); }); toast(`Removed ${s.name}${ptUndoHint()}`); }
    else { PT.sel = new Set(PT.pages.filter(p => p.s === s).map(p => p.id)); ptSync(); } };
  const bar = $("#pt_bar"), grid = $("#pt_grid"), stage = $("#pt_stage");
  bar.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled) return; const a = b.dataset.a, sp = PT.split;
    if (b.dataset.m && sp) { sp.mode = b.dataset.m; ptSync(); if (sp.mode === "ranges" && $("#pt_ranges")) $("#pt_ranges").focus(); return; }
    if (a === "all") { PT.sel = PT.sel.size === PT.pages.length ? new Set() : new Set(PT.pages.map(p => p.id)); ptSync(); }
    else if (a === "rotl" || a === "rotr") ptRotate([...PT.sel], a === "rotl" ? -90 : 90);
    else if (a === "del") ptDelete([...PT.sel]);
    else if (a === "extract") ptExtract();
    else if (a === "undo" || a === "redo") ptUndo(a === "redo");
    else if (a === "ocr") ptOcr();
    else if (a === "split") { PT.split = PT.splitMem || {mode: "cuts", cuts: new Set(), ranges: ""}; ptSync(); }
    else if (a === "every" && sp) { sp.cuts = new Set(PT.pages.slice(0, -1).map(p => p.id)); ptSync(); }
    else if (a === "nocuts" && sp) { sp.cuts.clear(); ptSync(); }
    else if (a === "splitx") { PT.splitMem = sp; PT.split = null; ptSync(); }
    else if (a === "splitgo") ptSplitGo(); };
  bar.oninput = e => { if (e.target.id === "pt_ranges" && PT.split) { PT.split.ranges = e.target.value; ptSync(); } };
  bar.onkeydown = e => { if (e.target.id === "pt_ranges" && e.key === "Enter") { e.preventDefault(); const go = $("#pt_splitgo"); if (go && !go.disabled) ptSplitGo(); } };
  grid.onclick = e => {
    if (PT.noClick) { PT.noClick = false; return; }
    const card = e.target.closest(".pt-card"); if (!card) return; const id = card.dataset.id, a = e.target.closest("[data-a]");
    if (a) { if (a.dataset.a === "view") ptPreview(id); else if (a.dataset.a === "rotr") ptRotate([id], 90); else if (a.dataset.a === "del") ptDelete([id]); return; }
    if (e.target.closest(".pt-cut")) { const c = PT.split && PT.split.cuts; if (c) { if (c.has(id)) c.delete(id); else c.add(id); ptSync(); } return; }
    if (e.target.closest(".pt-pg")) ptSelect(id, e.shiftKey);
  };
  grid.ondblclick = e => { const pg = e.target.closest(".pt-pg"); if (pg) ptPreview(pg.parentElement.dataset.id); };
  grid.onkeydown = e => {
    const pg = e.target.closest(".pt-pg"); if (!pg) return; const id = pg.parentElement.dataset.id, k = ptIdx(id), n = PT.pages.length; if (k < 0) return;
    const cols = ptCols(grid), step = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols}[e.key];
    if (step && e.altKey) { e.preventDefault(); ptNudge(id, step); return; }
    if (e.key === "Enter") { e.preventDefault(); ptPreview(id); return; }
    const to = step ? Math.max(0, Math.min(n - 1, k + step)) : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (to == null || e.ctrlKey || e.metaKey) return; e.preventDefault();
    if (e.shiftKey) { if (!PT.anchor || ptIdx(PT.anchor) < 0) PT.anchor = id; const a = ptIdx(PT.anchor); PT.sel = new Set(PT.pages.slice(Math.min(a, to), Math.max(a, to) + 1).map(p => p.id)); }
    PT.focus = PT.pages[to].id; ptSync(); ptFocusCard(PT.focus);
  };
  ptDnd(grid, stage);
  wireDrop(stage, ptAdd);
  PTQ.io = new IntersectionObserver(es => { for (const x of es) { const id = x.target.dataset.id; if (x.isIntersecting) { PTQ.near.add(id); const p = PT.pages.find(q => q.id === id); if (p) ptWant(p); } else PTQ.near.delete(id); } }, {rootMargin: "600px 0px"});
  ptSync();
}
/** bring the page up to date with PT without rebuilding it: files, toolbar, cards (kept by id, so thumbnails stay) */
function ptSync(animate) {
  if (!location.hash.startsWith("#/pdf")) return;
  const grid = $("#pt_grid"); if (!grid !== !(PT.srcs.length || PT.opening)) { renderPdf(); return; }
  if (!grid) return;
  ptFiles(); ptBar(); ptGrid(grid, animate);
  const save = $("#pt_save"); save.disabled = !PT.pages.length || !!PT.busy; save.innerHTML = PT.busy === "save" ? `<span class="spin"></span>Saving…` : `${icon("download")}<span>Download<span class="pt-xl"> PDF</span></span>`;
}
function ptFiles() {
  const multi = PT.pages.length > 0 && ptMulti(), count = new Map(); for (const p of PT.pages) count.set(p.s, (count.get(p.s) || 0) + 1);
  $("#pt_files").innerHTML = PT.srcs.filter(s => count.has(s)).map(s => `<span class="chip pt-file">${multi ? `<i class="pt-dot">${s.color + 1}</i>` : icon("file", "s")}<button type="button" class="nm" data-pick="${s.id}" title="Select the pages of ${esc(s.name)}">${esc(s.name)}</button><span class="mut">${plural(count.get(s), "page")}</span><button type="button" class="x" data-rm="${s.id}" title="Remove this file" aria-label="Remove ${esc(s.name)}">${icon("x", "s")}</button></span>`).join("")
    + (PT.opening ? `<span class="chip"><span class="spin"></span>Opening ${plural(PT.opening, "file")}…</span>` : "");
}
const ptBtn = (a, ic, label, tip, off, cls = "ghost") => `<button type="button" class="btn sm ${cls}" data-a="${a}" title="${esc(tip)}" ${off ? "disabled" : ""}>${icon(ic, "s")}<span class="lbl">${label}</span></button>`;
function ptBar() {
  const bar = $("#pt_bar"), act = document.activeElement;
  if (act && act.id === "pt_ranges") { ptSplitSum(); return; }  // typing: only the summary changes
  const keep = act && bar.contains(act) ? act.dataset.a || act.dataset.m : null, n = PT.pages.length, k = PT.sel.size, all = n > 0 && k === n, busy = !!PT.busy, sp = PT.split;
  if (sp) bar.innerHTML = `<span class="pt-ttl">${icon("scissors", "s")}Split</span>
    <div class="seg" role="group" aria-label="How to split"><button type="button" data-m="cuts" class="${sp.mode === "cuts" ? "on" : ""}" aria-pressed="${sp.mode === "cuts"}">Between pages</button><button type="button" data-m="ranges" class="${sp.mode === "ranges" ? "on" : ""}" aria-pressed="${sp.mode === "ranges"}">By page numbers</button></div>
    ${sp.mode === "cuts" ? `${ptBtn("every", "scissors", "Every page", "Cut after every page", n < 2)}${ptBtn("nocuts", "x", "Clear<span class=\"pt-xl\"> cuts</span>", "Remove all cuts", !sp.cuts.size)}`
      : `<input class="pt-ranges" id="pt_ranges" type="text" value="${esc(sp.ranges)}" placeholder="e.g. 1-3, 4-8, 10" aria-label="Page ranges · one PDF for each range" spellcheck="false" autocomplete="off">`}
    <div class="grow"></div><span class="pt-sum small" id="pt_sum" aria-live="polite"></span>
    <button type="button" class="btn sm ghost" data-a="splitx">Cancel</button><button type="button" class="btn sm p" data-a="splitgo" id="pt_splitgo"></button>`;
  else bar.innerHTML = `<button type="button" class="pt-all ${all ? "on" : k ? "some" : ""}" data-a="all" role="checkbox" aria-checked="${all ? "true" : k ? "mixed" : "false"}" aria-label="Select all pages" title="Select all (${PT_KEY.a})" ${n ? "" : "disabled"}><span class="bx">${icon(k && !all ? "minus" : "check", "s")}</span></button>
    <span class="pt-count">${k ? `<b>${k}</b> of ${n} selected` : n ? `${plural(n, "page")}<span class="mut pt-tip"> · click to select</span>` : "No pages"}</span>
    <span class="vsep"></span>
    ${ptBtn("rotl", "rotate-ccw", "Left", "Rotate left (Shift+R)", !k)}${ptBtn("rotr", "rotate-cw", "Right", "Rotate right (R)", !k)}${ptBtn("del", "trash", "Delete", "Delete (Del)", !k)}${PT.busy === "extract" ? `<button type="button" class="btn sm ghost k" disabled><span class="spin"></span><span class="lbl">Saving…</span></button>` : ptBtn("extract", "download", "Extract", "Download the selected pages as a new PDF", !k || busy, "ghost k")}
    <div class="grow"></div>
    <button type="button" class="btn sm ghost icon" data-a="undo" title="Undo (${PT_KEY.z})" aria-label="Undo" ${PT.undo.length ? "" : "disabled"}>${icon("undo", "s")}</button><button type="button" class="btn sm ghost icon" data-a="redo" title="Redo (${PT_KEY.y})" aria-label="Redo" ${PT.redo.length ? "" : "disabled"}>${icon("redo", "s")}</button>
    <span class="vsep"></span>
    ${PT.busy === "ocr" ? `<button type="button" class="btn sm k" disabled><span class="spin"></span><span class="lbl">OCR</span></button>` : ptBtn("ocr", "scan", "OCR", k ? "Read the text of the selected pages on the Scan page" : "Read the text of these pages on the Scan page", !n || busy, "k")}${ptBtn("split", "scissors", "Split", "Split into several PDFs", n < 2 || busy, "k")}`;
  bar.classList.toggle("splitting", !!sp); if (sp) ptSplitSum();
  if (keep) { const alt = {split: "[data-m].on", splitx: '[data-a="split"]'}[keep];  // into / out of split mode: focus stays in the bar
    const el = bar.querySelector(`[data-a="${keep}"],[data-m="${keep}"]`) || (alt && bar.querySelector(alt)); if (el && !el.disabled) el.focus(); else ptFocusCard(PT.focus); }
}
function ptSplitSum() {
  const sum = $("#pt_sum"), go = $("#pt_splitgo"); if (!sum || !go || !PT.split) return;
  const {parts, err} = ptParts(), cuts = PT.split.mode === "cuts", ok = cuts ? parts.length > 1 : parts.length > 0, list = parts.map(p => ThaPdfTools.fmtRanges(p.nums));
  sum.classList.toggle("err", !!err);
  sum.textContent = err || (cuts && !ok ? "Click ✂ between two pages to cut" : !ok ? "One PDF for each range" : `${plural(parts.length, "PDF")}: ${list.slice(0, 6).join(" · ")}${list.length > 6 ? " · …" : ""}`);
  sum.title = sum.textContent;
  go.disabled = !ok || !!PT.busy;
  go.innerHTML = PT.busy === "split" ? `<span class="spin"></span>${PT.busyText || "Saving…"}` : `${icon("download", "s")}${ok && parts.length > 1 ? `Download ${parts.length} PDFs` : "Download"}`;
}
function ptCard(p) {
  const el = document.createElement("div"); el.className = "pt-card"; el.dataset.id = p.id; el.setAttribute("role", "listitem"); el._r = p.rot;
  el.innerHTML = `<button type="button" class="pt-pg" tabindex="-1"><span class="pt-th"><span class="pt-ph"></span></span><span class="pt-ck">${icon("check", "s")}</span></button>
    <span class="pt-acts"><button type="button" tabindex="-1" data-a="view" title="Preview (Enter)" aria-label="Preview">${icon("expand", "s")}</button><button type="button" tabindex="-1" data-a="rotr" title="Rotate right" aria-label="Rotate right">${icon("rotate-cw", "s")}</button><button type="button" tabindex="-1" data-a="del" title="Delete" aria-label="Delete">${icon("trash", "s")}</button></span>
    <span class="pt-cap"><b class="num"></b><span class="pt-src"></span></span>
    <button type="button" class="pt-cut" hidden>${icon("scissors", "s")}</button>`;
  return el;
}
function ptGrid(grid, animate) {
  const n = PT.pages.length, multi = n > 0 && ptMulti(), sp = PT.split, cuts = !!(sp && sp.mode === "cuts"), old = new Map([...grid.children].map(el => [el.dataset.id, el]));
  const flip = animate && old.size && !matchMedia("(prefers-reduced-motion: reduce)").matches ? new Map([...old].map(([id, el]) => [id, el.getBoundingClientRect()])) : null;
  if (PT.focus && ptIdx(PT.focus) < 0) PT.focus = null; if (!PT.focus && n) PT.focus = PT.pages[0].id;
  // which part each page falls in (cuts), or which pages a range takes (ranges)
  const part = new Map(); let inRange = null;
  if (cuts) { let k = 0; PT.pages.forEach((p, j) => { part.set(p.id, k); if (sp.cuts.has(p.id) && j < n - 1) k++; }); }
  else if (sp) inRange = new Set(ptParts().parts.flatMap(x => x.nums));
  let prev = null;
  PT.pages.forEach((p, k) => {
    let el = old.get(p.id); if (el) old.delete(p.id); else { el = ptCard(p); if (PTQ.io) PTQ.io.observe(el); }
    const sel = PT.sel.has(p.id), pg = el.firstElementChild, cut = el.lastElementChild, src = el.querySelector(".pt-src");
    el.classList.toggle("picked", sel); pg.setAttribute("aria-pressed", sel ? "true" : "false"); pg.tabIndex = PT.focus === p.id ? 0 : -1;
    pg.setAttribute("aria-label", `Page ${k + 1} of ${n}${multi ? ` · ${p.s.name} page ${p.i + 1}` : p.i !== k ? ` · was page ${p.i + 1}` : ""}${p.rot ? ` · turned ${p.rot}°` : ""}`);
    el.querySelector(".num").textContent = k + 1;
    const html = cuts ? `<span class="pt-part">Part ${part.get(p.id) + 1}</span>` : multi ? `<i class="pt-dot">${p.s.color + 1}</i><span class="nm">${esc(ptStem(p.s.name))}</span> · p.${p.i + 1}` : p.i !== k ? `p.${p.i + 1}` : "";
    if (src._h !== html) { src.innerHTML = html; src._h = html; src.title = multi ? `${p.s.name} · page ${p.i + 1}` : ""; }
    const d = ((p.rot - el._r) % 360 + 540) % 360 - 180; el._r += d; el.style.setProperty("--r", el._r + "deg");  // turn the short way
    ptPaintThumb(el, p);
    cut.hidden = !cuts || k === n - 1;
    if (!cut.hidden) { const on = sp.cuts.has(p.id); cut.classList.toggle("on", on); cut.setAttribute("aria-pressed", on ? "true" : "false"); cut.title = on ? `Join pages ${k + 1} and ${k + 2}` : `Split after page ${k + 1}`; cut.setAttribute("aria-label", cut.title); }
    el.classList.toggle("alt", cuts && part.get(p.id) % 2 === 1); el.classList.toggle("out", !!inRange && !inRange.has(k + 1));
    const at = prev ? prev.nextElementSibling : grid.firstElementChild; if (at !== el) grid.insertBefore(el, at); prev = el;
  });
  for (const el of old.values()) { if (PTQ.io) PTQ.io.unobserve(el); PTQ.near.delete(el.dataset.id); el.remove(); }
  grid.classList.toggle("cutting", cuts); $("#pt_none").classList.toggle("hide", n > 0 || PT.opening > 0);
  if (flip) for (const el of grid.children) { const b = flip.get(el.dataset.id);
    if (!b) { el.animate([{opacity: 0, transform: "scale(.94)"}, {opacity: 1, transform: "none"}], {duration: 200, easing: "ease-out"}); continue; }
    const a = el.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
    if (Math.abs(dx) + Math.abs(dy) > 1) el.animate([{transform: `translate(${dx}px,${dy}px)`}, {transform: "none"}], {duration: 240, easing: "cubic-bezier(.2,.7,.2,1)"}); }
}

/* drag to reorder: a mouse drags after 6 px; a finger after a short press (a quick swipe still scrolls). Dragging a
   selected page carries the whole selection. */
function ptDnd(grid, stage) {
  const ins = $("#pt_ins"), phone = () => matchMedia("(max-width:860px)").matches; let d = null;
  const end = () => { if (!d) return; clearTimeout(d.timer); cancelAnimationFrame(d.raf);
    if (d.active) { grid.classList.remove("dnd"); grid.querySelectorAll(".dragging").forEach(x => x.classList.remove("dragging")); if (d.ghost) d.ghost.remove(); ins.classList.add("hide"); PT.noClick = true; setTimeout(() => { PT.noClick = false; }, 0); }
    d = null; PT.dragCancel = null; };
  const place = () => {
    d.ghost.style.transform = `translate(${d.x}px,${d.y}px) translate(${d.touch ? "-50%,-125%" : "14px,10px"})`;
    const cards = [...grid.children]; if (!cards.length) return; const rs = cards.map(c => c.getBoundingClientRect()), rows = [];
    rs.forEach((r, k) => { const row = rows[rows.length - 1]; if (row && Math.abs(r.top - row.top) < 2) row.end = k; else rows.push({top: r.top, start: k, end: k}); });
    let row = rows[0], best = Infinity;
    for (const r of rows) { const bottom = rs[r.start].bottom, dist = d.y < r.top ? r.top - d.y : d.y > bottom ? d.y - bottom : 0; if (dist < best) { best = dist; row = r; } }
    let to = row.end + 1; for (let k = row.start; k <= row.end; k++) if (d.x < rs[k].left + rs[k].width / 2) { to = k; break; }
    d.to = to;
    const sr = stage.getBoundingClientRect(), gap = parseFloat(getComputedStyle(grid).columnGap) || 0, x = to <= row.end ? rs[to].left - gap / 2 : rs[row.end].right + gap / 2;
    ins.style.left = (x - sr.left - 1.5) + "px"; ins.style.top = (row.top - sr.top) + "px"; ins.style.height = rs[row.start].width + "px"; ins.classList.remove("hide");
  };
  const start = () => {
    if (!d || d.active) return; clearTimeout(d.timer); d.active = true; PT.dragCancel = end;
    d.ids = PT.sel.has(d.id) ? ptSelPages().map(p => p.id) : [d.id];
    try { d.pg.setPointerCapture(d.pid); } catch { }
    grid.classList.add("dnd"); for (const id of d.ids) { const c = grid.querySelector(`[data-id="${id}"]`); if (c) c.classList.add("dragging"); }
    const img = d.pg.querySelector("img"), p = PT.pages[ptIdx(d.id)];
    d.ghost = document.createElement("div"); d.ghost.className = "pt-ghost";
    d.ghost.innerHTML = (img ? `<img src="${img.src}" alt="" style="transform:rotate(${p ? p.rot : 0}deg)">` : "") + (d.ids.length > 1 ? `<span class="n">${d.ids.length}</span>` : "");
    document.body.appendChild(d.ghost);
    if (d.touch && navigator.vibrate) try { navigator.vibrate(10); } catch { }
    const tick = () => { if (!d || !d.active) return; const top = phone() ? 120 : 70, bottom = innerHeight - (phone() ? 130 : 70);
      const v = d.y < top ? -Math.min(22, (top - d.y) / 3 + 2) : d.y > bottom ? Math.min(22, (d.y - bottom) / 3 + 2) : 0;
      if (v) { window.scrollBy(0, v); place(); } d.raf = requestAnimationFrame(tick); };
    d.raf = requestAnimationFrame(tick); place();
  };
  grid.addEventListener("pointerdown", e => {
    if (d || !e.isPrimary || e.button !== 0 || PT.busy) return; const pg = e.target.closest(".pt-pg"); if (!pg) return;
    d = {id: pg.parentElement.dataset.id, pg, pid: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, touch: e.pointerType === "touch", active: false};
    if (d.touch) d.timer = setTimeout(start, 380);
  });
  grid.addEventListener("pointermove", e => { if (!d || e.pointerId !== d.pid) return; d.x = e.clientX; d.y = e.clientY;
    if (d.active) { place(); return; }
    const far = Math.hypot(d.x - d.x0, d.y - d.y0); if (d.touch) { if (far > 10) end(); } else if (far > 6) start(); });
  grid.addEventListener("pointerup", e => { if (!d || e.pointerId !== d.pid) return; const {active, ids, to, id} = d; end(); if (active && to != null) { PT.focus = id; ptMoveTo(ids, to); } });
  grid.addEventListener("pointercancel", e => { if (d && e.pointerId === d.pid) end(); });
  grid.addEventListener("touchmove", e => { if (d && d.active) e.preventDefault(); }, {passive: false});  // a held page moves; the page does not scroll
  grid.addEventListener("contextmenu", e => { if (e.target.closest(".pt-pg") && (d || matchMedia("(pointer:coarse)").matches)) e.preventDefault(); });
  grid.addEventListener("dragstart", e => e.preventDefault());
}
// keys while the PDF page is shown (not while typing, or with a dialog, menu or the preview open)
document.addEventListener("keydown", e => {
  if (!$("#pt_grid") || e.defaultPrevented) return;
  if (PT.dragCancel) { if (e.key === "Escape") { e.preventDefault(); PT.dragCancel(); } return; }
  if ($("#pt_preview") || $("#lightbox") || !$("#notice").classList.contains("hide") || document.querySelector(".menu")) return;
  const t = e.target; if (t && t.closest && t.closest("input,textarea,select,[contenteditable]")) return;
  const mod = e.ctrlKey || e.metaKey, key = (e.key || "").toLowerCase();
  if (mod && !e.altKey && key === "z") { e.preventDefault(); ptUndo(e.shiftKey); return; }
  if (mod && !e.altKey && key === "y") { e.preventDefault(); ptUndo(true); return; }
  if (mod && !e.altKey && key === "a") { e.preventDefault(); PT.sel = new Set(PT.pages.map(p => p.id)); ptSync(); return; }
  if (mod || e.altKey) return;
  const card = t && t.closest && t.closest(".pt-card"), ids = () => PT.sel.size ? [...PT.sel] : card ? [card.dataset.id] : [];
  if (e.key === "Delete" || e.key === "Backspace") { const x = ids(); if (x.length) { e.preventDefault(); ptDelete(x); } }
  else if (key === "r") { const x = ids(); if (x.length) { e.preventDefault(); ptRotate(x, e.shiftKey ? -90 : 90); } }
  else if (e.key === "Escape") { if (PT.split) { PT.splitMem = PT.split; PT.split = null; ptSync(); } else if (PT.sel.size) { PT.sel.clear(); ptSync(); } }
});

/* preview: one page large, ← → for the others, R / Shift+R turn it */
function ptPreview(id) {
  if ($("#pt_preview") || ptIdx(id) < 0) return;
  let k = ptIdx(id), ang = 0, cv = null, tok = 0;
  const el = document.createElement("div"); el.className = "lb pt-lb"; el.id = "pt_preview"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Page preview");
  el.innerHTML = `<div class="lb-bar"><b id="pt_pv_t"></b><span class="mut" id="pt_pv_s"></span><div class="grow"></div>
      <button class="tool" data-a="prev" title="Previous page (←)" aria-label="Previous page">${icon("chevron-left", "s")}</button><span class="small num pt-pvn" id="pt_pv_n"></span><button class="tool" data-a="next" title="Next page (→)" aria-label="Next page">${icon("chevron-right", "s")}</button>
      <button class="tool" data-a="rotl" title="Rotate left (Shift+R)" aria-label="Rotate left">${icon("rotate-ccw", "s")}</button><button class="tool" data-a="rotr" title="Rotate right (R)" aria-label="Rotate right">${icon("rotate-cw", "s")}</button>
      <button class="tool" data-a="close" title="Close (Esc)" aria-label="Close">${icon("x", "s")}</button></div>
    <div class="lb-body" id="pt_pv_body"><div class="pt-pv" id="pt_pv"></div></div>`;
  const opener = document.activeElement; document.body.appendChild(el); document.body.style.overflow = "hidden"; $('[data-a="close"]', el).focus();
  const body = $("#pt_pv_body"), box = $("#pt_pv");
  const fit = () => { if (!cv) return; const W = Math.max(60, body.clientWidth - 48), H = Math.max(60, body.clientHeight - 48), q = ((ang % 180) + 180) % 180 !== 0, w = cv.width, h = cv.height, s = Math.min(W / (q ? h : w), H / (q ? w : h));
    box.style.width = (q ? h : w) * s + "px"; box.style.height = (q ? w : h) * s + "px"; cv.style.width = w * s + "px"; cv.style.height = h * s + "px"; cv.style.transform = `translate(-50%,-50%) rotate(${ang}deg)`; };
  const show = async () => {
    const p = PT.pages[k]; if (!p) { close(); return; } const my = ++tok, n = PT.pages.length; ang = p.rot;
    $("#pt_pv_t").textContent = `Page ${k + 1} of ${n}`; $("#pt_pv_s").textContent = p.s.name + (ptMulti() || p.i !== k ? ` · page ${p.i + 1}` : ""); $("#pt_pv_n").textContent = `${k + 1} / ${n}`;
    $('[data-a="prev"]', el).disabled = k === 0; $('[data-a="next"]', el).disabled = k >= n - 1;
    cv = null; box.style.width = box.style.height = ""; box.innerHTML = `<span class="skel pt-pvsk" aria-label="Loading the page"></span>`;
    try { const page = await p.s.doc.getPage(p.i + 1), r = await T.pdf.render(page, Math.min(2600, Math.round(Math.max(innerWidth, innerHeight) * Math.min(2, window.devicePixelRatio || 1)))); page.cleanup();
      if (my !== tok || !el.isConnected) return; cv = r.canvas; cv.style.transition = "none"; box.innerHTML = ""; box.appendChild(cv); fit(); requestAnimationFrame(() => { if (cv) cv.style.transition = ""; }); }
    catch (e) { console.warn(e); if (my === tok) box.innerHTML = `<span class="small">This page can't be shown</span>`; }
  };
  const go = d => { const j = k + d; if (j < 0 || j >= PT.pages.length) return; k = j; show(); };
  const rot = d => { const p = PT.pages[k]; if (!p) return; ptRotate([p.id], d); ang += d; fit(); };
  const close = () => { document.removeEventListener("keydown", onKey, true); window.removeEventListener("resize", fit); el.remove(); document.body.style.overflow = ""; tok++;
    const p = PT.pages[k]; if (p && $("#pt_grid")) { PT.focus = p.id; ptSync(); ptFocusCard(p.id); } else if (opener && opener.isConnected && opener.focus) opener.focus(); };
  const onKey = e => { if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1);
    else if ((e.key === "r" || e.key === "R") && !e.ctrlKey && !e.metaKey && !e.altKey) rot(e.shiftKey ? -90 : 90); else return; e.preventDefault(); e.stopPropagation(); };
  document.addEventListener("keydown", onKey, true); window.addEventListener("resize", fit);
  el.querySelector(".lb-bar").onclick = e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === "prev") go(-1); if (a === "next") go(1); if (a === "rotl") rot(-90); if (a === "rotr") rot(90); if (a === "close") close(); };
  body.onclick = e => { if (e.target === body) close(); };
  show();
}

/* ---------------------------------------------------------------- router + boot */
const ROUTES = {home: renderHome, pdf: renderPdf, select: renderSelect, scan: renderScan, process: renderProcess, review: a => renderReview(a), documents: renderDocuments, settings: renderSettings, help: renderHelp, dashboard: renderScan, new: renderScan, batch: renderDocuments};
const TITLES = {home: "Home", pdf: "PDF", scan: "Scan", select: "Select", process: "Processing", review: "Review", documents: "Documents", settings: "Settings", help: "Help"};
function route(e) { closeMenus(); const [, r = "scan", arg = ""] = location.hash.split("/"); sidebar(); document.title = (TITLES[r] ? TITLES[r] + " · " : "") + "ThaOCR";
  $("#shell").classList.toggle("landing", r === "home");  // Home is a website page: its own header, no sidebar; the app pages keep the sidebar
  const wide = r === "review" || r === "select" || r === "pdf"; view.classList.toggle("wide", wide); $(".topbar").classList.toggle("wide", wide);
  view.classList.add("enter"); clearTimeout(route.t); route.t = setTimeout(() => view.classList.remove("enter"), 350);  // entry animation on page change only, not on re-renders
  (ROUTES[r] || renderScan)(arg); window.scrollTo(0, 0);
  if (e && e.type === "hashchange" && !(document.activeElement && document.activeElement.closest && document.activeElement.closest(".page"))) view.focus({preventScroll: true});  // screen readers land on the new page
}
window.addEventListener("hashchange", () => { if (!window.thaLoadFailed) route(); });
(async () => {
  $(".skip").onclick = e => { e.preventDefault(); view.focus(); };  // "#view" would be read as a route
  // Home's phone menu: a full height panel; Esc, a link or a page change closes it
  const burger = $("#lburger"), menu = $("#lmenu");
  const setMenu = open => { $("#shell").classList.toggle("menu-open", open); burger.setAttribute("aria-expanded", String(open)); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu"); document.body.style.overflow = open ? "hidden" : ""; view.inert = open; };
  burger.onclick = () => setMenu(burger.getAttribute("aria-expanded") !== "true");
  menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  window.addEventListener("hashchange", () => setMenu(false));
  matchMedia("(min-width:861px)").addEventListener("change", e => { if (e.matches) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") { setMenu(false); burger.focus(); } });
  applyTheme(); document.querySelectorAll(".themetog").forEach(b => b.onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
  setSideCollapsed(localStorage.getItem("thaocr.sideCollapsed") === "1");
  try { const m = sessionStorage.getItem("thaocr.resetMsg"); if (m) { sessionStorage.removeItem("thaocr.resetMsg"); setTimeout(() => toast(m), 600); } } catch { }
  $("#sidetog").onclick = () => setSideCollapsed(!$("#shell").classList.contains("collapsed"));
  document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === "S" || e.key === "s")) { e.preventDefault(); setSideCollapsed(!$("#shell").classList.contains("collapsed")); } });
  if (window.thaLoadFailed) return;   // index.html shows the "did not load" message
  try { await store.init(); }
  catch (e) { view.innerHTML = `<div class="empty" role="alert"><h2>ThaOCR did not load</h2><p>Check your connection, then try again.</p><button class="btn p" id="boot_retry">Reload the page</button></div>`; $("#boot_retry").onclick = () => location.reload(); throw e; }
  // warm up the models in the background on capable devices, once the notice has been read, and only on a page that reads
  // text: Home (#/home), Help and the PDF page tools never start a download by themselves
  const WARM = new Set(["scan", "select", "process", "review", "documents", "settings"]); let warm = false;
  const preload = () => { if (warm || !store.settings.noticeSeen || !WARM.has(location.hash.split("/")[1] || "scan")) return;
    if (RECO && RECO.tier !== "low" && !(DEVICE && DEVICE.saveData)) { warm = true; ensureModels(() => {}).then(() => { if (location.hash === "#/scan") renderScan(); }).catch(e => { warm = false; console.warn("model preload failed", e); }); } };
  window.addEventListener("hashchange", () => preload());
  // the notice is shown on the first visit and after a hard reload (Ctrl+Shift+R / Cmd+Shift+R / Ctrl+F5),
  // not after a normal reload. The page cannot tell the two reloads apart afterwards, so the hard-reload keys are
  // caught before the page unloads and remembered in sessionStorage. Models are fetched before the notice is
  // confirmed only if the user already accepted it once (they are then in the browser cache anyway).
  const seenBefore = !!store.settings.noticeSeen;
  let hard = false;
  try { hard = sessionStorage.getItem("thaocr.hardReload") === "1"; sessionStorage.removeItem("thaocr.hardReload"); } catch { }
  document.addEventListener("keydown", e => {
    const k = (e.key || "").toLowerCase();
    if (((e.ctrlKey || e.metaKey) && e.shiftKey && k === "r") || (k === "f5" && (e.ctrlKey || e.shiftKey)))
      try { sessionStorage.setItem("thaocr.hardReload", "1"); } catch { }
  }, true);
  // a first visit (notice not read, no documents) opens on Home, which says what the notice says; a returning visitor opens on Scan
  const land = !location.hash ? (seenBefore || store.docs.length ? "#/scan" : "#/home") : null;
  if (land) history.replaceState(null, "", land);
  if ((!seenBefore || hard) && location.hash !== "#/home") { $("#notice").classList.remove("hide"); setTimeout(() => $("#notice_ok").focus(), 60); }
  $("#notice_ok").onclick = () => { $("#notice").classList.add("hide"); if (!seenBefore) { store.settings.noticeSeen = true; store.save(); preload(); } };
  route(); sidebar();
  try { await deviceCheck(); } catch (e) { console.warn(e); }
  sidebar(); if (location.hash === "#/scan") renderScan(); fillDownloadText();   // the notice (and Help) now say this device's size
  // warm up in the background on capable devices: the first scan then starts at once
  preload(); // nothing is downloaded before the user has read the notice (or left Home through one of its buttons)
})();
