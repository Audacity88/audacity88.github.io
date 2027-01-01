// Render the originals locally. Production only needs the checked-in PNGs.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cards, previewFor } from '../src/data/social-cards.mjs';

const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const temp = mkdtempSync(join(tmpdir(), 'social-'));
const ink = '#0d1938', cream = '#fff7dc', sun = '#ffce42', blue = '#3574ff', mint = '#80efd3', coral = '#ff805b';
const path = (d, fill = 'none') => `<path d="${d}" fill="${fill}"/>`;
const circle = (cx, cy, r, fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
const box = (x,y,w,h,color,r=18) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
const eyes = circle(159,180,11,ink)+circle(236,180,11,ink)+path('M170 212q28 32 56 0');
const bubble = (color) => path('M85 78H310Q356 78 356 125V230Q356 275 310 275H180L110 327V275H85Q42 275 42 230V125Q42 78 85 78Z',color);
const camera = box(44,115,315,212,blue,30)+box(77,85,72,30,sun,6)+circle(211,220,84,cream)+circle(211,220,60,ink)+circle(192,200,19,mint)+circle(315,152,12,coral);
const sheet = box(78,43,244,310,cream)+box(135,24,130,55,sun,10);
const lines = repeat(3,i=>path(`M158 ${135+i*71}h117`));
const art = {
  'daily-business': path('M0 0H400V330L330 400H0Z',sun)+path('M330 400V330H400',cream)
    + '<g fill="#0d1938" stroke="none" text-anchor="middle"><text x="200" y="105" font-family="Menlo" font-size="44" font-weight="bold">Day 1:</text><text x="200" y="234" font-family="Georgia" font-style="italic" font-weight="bold" font-size="132">Eve</text></g>'
    + path('M70 270q119-18 254 0') + '<g transform="translate(112 232) scale(.44)">'+eyes+'</g>',
  home: box(46,102,308,202,blue,60)+box(76,132,248,138,cream,44)+eyes+path('M200 102V61M44 183H22v45h22m312-45h22v45h-22')+circle(200,49,22,sun)+path('M125 305v35h150v-35',sun),
  background: circle(148,157,107,sun)+path('M25 312H373M57 303V202h123v101M85 207v95m63-95v95',cream)+path('M18 201q68-15 100-60 36 49 100 60l-20 10H37zM48 147q52-19 70-51 27 38 73 51l-16 12H64z',coral)+path('M202 312V173h31V93h58V160h22v152zm45-219V48m31 45V48m35 264V196h44v116',blue)+path('M251 130v147m21-147v147m61-55v55'),
  consulting: path('M101 96h194v205H101z',cream)+box(37,46,130,106,blue)+box(227,248,139,107,sun)+circle(296,98,62,mint)+path('M268 96l21 21 37-41M72 99h59m-29-29v58M259 299h75m-26-26 26 26-26 26')+circle(100,299,49,coral),
  hire: path('M137 127V67h126v60',sun)+box(38,110,324,224,blue,34)+path('M38 185l162 56 162-56v-42q0-33-33-33H71q-33 0-33 33z',cream)+box(167,202,66,68,sun,9),
  'work-with-me': sheet+lines+repeat(3,i=>path(`M103 ${130+i*71}l12 13 24-28`)),
  resume: sheet+circle(135,150,31,blue)+path('M196 138h81m-81 30h59M119 225h160m-160 41h160m-160 41h105'),
  eve: bubble(sun)+eyes+path('M91 182v-15a108 108 0 0 1 216 0v49q0 32-38 32')+box(72,156,42,68,blue)+box(284,156,42,68,blue)+circle(261,248,12,cream),
  'meet-eve': path('M60 80q-35 33 10 118 50 94 143 136 76 33 109-5l32-45q6-13-12-24l-81-42-40 41q-56-27-83-86l39-37-43-85q-9-15-23-7z',sun)+path('M220 55q108 10 127 130M222 105q67 9 77 82M224 151q28 5 30 34'),
  art: camera+repeat(7,i=>`<g transform="rotate(${i*51.43} 211 220)">${path('M211 220q-47-33 0-60 43 27 0 60',i%2?coral:sun)}</g>`),
  now: circle(200,200,153,blue)+circle(200,200,125,cream)+repeat(12,i=>`<path transform="rotate(${i*30} 200 200)" d="M200 91v13"/>`)+path('M200 132v68l62 43')+circle(200,200,15,coral),
  property: path('M45 330V138l132-83 119 78v197z',blue)+path('M160 330V184l102-70 104 70v146z',sun)+repeat(3,i=>box(75,153+i*55,36,28,cream,3))+box(200,205,42,40,cream,3)+box(285,205,42,40,cream,3)+box(240,276,44,54,coral,3),
  'working-on': path('M45 330V138l132-83 119 78v197z',blue)+path('M160 330V184l102-70 104 70v146z',sun)+repeat(3,i=>box(75,153+i*55,36,28,cream,3))+box(200,205,42,40,cream,3)+box(285,205,42,40,cream,3)+box(240,276,44,54,coral,3),
  universe: circle(200,200,123,sun)+path('M91 140q-174 137 12 102 167-31 251-124 35-40-63-17 196-25 28 97-189 135-293 89-55-38 65-147',blue)+circle(318,298,33,mint)+circle(65,74,23,coral),
  eyrie: box(32,55,336,240,ink)+box(53,76,294,196,blue)+path('M200 299v40m-78 0h156M100 193l100-71 103 71-103 34z')+circle(100,193,25,sun)+circle(200,122,27,cream)+circle(303,193,25,mint)+circle(200,227,22,coral),
  'swift-ship': box(44,100,310,220,cream)+path('M48 113l151 120 151-120',sun)+path('M56 307l109-99m177 99L235 208')+circle(302,109,64,blue)+path('M271 111l22 21 41-48'),
  'witness-lexington': circle(200,195,155,blue)+circle(200,72,38,cream)+path('M99 142l101-65 101 65zM114 316h172l18 34H96z',coral)+box(128,143,144,172,sun,8)+path('M200 287c-76-11-24-62-17-85q17 22 20 13 21-21 12-46c62 76 32 116-15 118z',cream)+path('M152 144v170m96-170v170M57 176l26 15m-27 64 28-11m259-68-26 15m27 64-28-11'),
  'model-picker': repeat(3,i=>box(45,45+i*111,310,88,[cream,sun,cream][i])+circle(96,89+i*111,17,[coral,blue,mint][i])+path(`M140 ${88+i*111}h94`))+path('M260 202l20 20 42-48'),
  'codex-video-vision': box(30,78,340,245,ink)+box(80,78,240,245,blue,0)+path('M155 129l117 72-117 70z',sun)+repeat(4,i=>box(42,99+i*57,24,29,cream,4)+box(334,99+i*57,24,29,cream,4)),
  'codex-skills': repeat(3,i=>path(`M200 ${175-i*65}l166 91-166 91-166-91z`,[coral,blue,sun][i]))+path('M144 113l-35 23 35 22m112-45 35 23-35 22m-40-54-32 64'),
  chatgenius: bubble(mint)+'<g transform="translate(418 400) rotate(180) scale(.78)">'+bubble(blue)+'</g>'+repeat(3,i=>circle(212+i*54,261,11,cream)),
  tono4: camera+path('M41 75V34h52m216 0h50v41M161 55l40 28 38-28'),
};
function render(route,[first,last,caption]) {
  const key = route.split('/').pop() || 'home';
  const title = (str,y,italic) => `<text x="66" y="${y}" fill="${italic?sun:cream}" font-family="${italic?'Georgia':'Helvetica Neue,Arial'}" font-style="${italic?'italic':'normal'}" font-weight="${italic?700:900}" font-size="120" letter-spacing="-6">${str.replaceAll('&','&amp;')}</text>`;
  return `<!doctype html><style>body{margin:0}svg{display:block}</style>
  <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#ffffff" opacity=".14" stroke-width="1.5"/></pattern></defs>
    <rect width="1200" height="630" fill="#17294e"/><rect width="1200" height="630" fill="url(#grid)"/>
    <g fill="${mint}" font-family="Menlo,monospace" font-weight="bold" font-size="23" letter-spacing="2">
      ${repeat(5,i=>path(`M${70+i*12} 93l10-20h7l-10 20z`,mint))}
      <text x="153" y="92">${route.startsWith('projects/')?'CASE STUDY':'DAN GILLES'}</text>
    </g>
    ${title(first,263,false)}${title(last,390,true)}
    ${path('M68 426q237-23 471-7l-75 9q-196-5-396 9z',coral)}
    ${(key === 'daily-business' ? caption.split(/ (?=something )/) : [caption]).map((line,i) =>
      `<text x="70" y="${(key === 'daily-business' ? 488 : 502)+i*38}" font-family="Helvetica Neue,Arial" font-size="29" font-weight="500" fill="${cream}">${line}</text>`).join('')}
    <g transform="translate(747 98) rotate(7 200 200)" stroke="${ink}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
      ${box(7,15,400,400,ink,36)}${key === 'daily-business' ? '' : box(0,0,400,400,cream,36)}
      ${art[key]}
      ${path('M150-20h108l-10 17 10 17-10 15H140l10-16-10-16z',coral)}
    </g>
    <text x="70" y="578" fill="${sun}" font-family="Menlo,monospace" font-size="24" font-weight="bold">dangilles.dev</text>
  </svg><script>for(const t of document.querySelectorAll("text")){const w=t.getComputedTextLength(); if(w>635)t.setAttribute('font-size',Math.floor(parseFloat(t.getAttribute('font-size'))*635/w))}</script>`;
}
mkdirSync(new URL('../public/social/',import.meta.url),{recursive:true});
writeFileSync(new URL('../public/social/eve-headset.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" stroke="${ink}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">${art.eve}</svg>`);
try {
  for(const [route,copy] of cards){
    if (process.argv[2] && process.argv[2] !== route) continue;
    const file = fileURLToPath(new URL('../public/'+previewFor(route).file, import.meta.url));
    const html = join(temp,'preview.html');
    writeFileSync(html,render(route,copy));
    execFileSync(chrome,['--headless=new','--no-first-run','--disable-extensions','--hide-scrollbars',
      '--user-data-dir='+join(temp,'profile'),'--force-device-scale-factor=1','--window-size=1200,630',
      '--screenshot='+file,'file://'+html],{timeout:30000,stdio:'pipe'});
    console.log(file);
  }
} finally { rmSync(temp,{recursive:true,force:true}); }
