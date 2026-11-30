const sharp = require('sharp'), fs = require('fs'), path = require('path');
const out = path.join(__dirname, '..', 'assets', 'icons'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
// глифы
const bolt = c => `<path d="M142 44 L84 138 a6 6 0 0 0 5 9 H122 L112 208 a4 4 0 0 0 7 3 L174 120 a6 6 0 0 0 -5 -9 H136 L148 47 a3.5 3.5 0 0 0 -6 -3 Z" fill="${c}"/>`;
const power = c => `<path d="M128 62 V124" stroke="${c}" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M92 88 A58 58 0 1 0 164 88" stroke="${c}" stroke-width="18" stroke-linecap="round" fill="none"/>`;
const ring = c => `<circle cx="128" cy="128" r="62" fill="none" stroke="${c}" stroke-width="16"/><circle cx="128" cy="128" r="22" fill="${c}"/>`;
const wave = c => `<path d="M52 150 C82 96 106 96 128 128 S174 160 204 106" stroke="${c}" stroke-width="20" stroke-linecap="round" fill="none"/>`;
const D = {
  night: { bg: 'url(#night)', g: bolt('#ffffff'), sheen: 1 },
  snow: { bg: 'url(#snow)', g: bolt('#14161c') },
  ocean: { bg: 'url(#ocean)', g: wave('#ffffff'), sheen: 1 },
  wblack: { bg: '#000000', g: wave('#ffffff') },
  wwhite: { bg: 'url(#snow)', g: wave('#14161c') },
  wdark: { bg: 'url(#night)', g: wave('url(#oceang)') },
  wgray: { bg: 'url(#graphite)', g: wave('#ffffff'), sheen: 1 },
  wmint: { bg: 'url(#night)', g: wave('url(#mintg)') },
  wsunset: { bg: 'url(#ember)', g: wave('#ffffff'), sheen: 1 },
  neon: { bg: 'url(#night)', g: bolt('url(#mintg)') },
  sunset: { bg: 'url(#night)', g: bolt('url(#ember)') },
  graphite: { bg: 'url(#graphite)', g: power('#ffffff') },
};
const defs = `<defs>
<linearGradient id="night" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#23262f"/><stop offset="1" stop-color="#08090c"/></linearGradient>
<linearGradient id="aurora" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b7bff"/><stop offset=".55" stop-color="#6a8cff"/><stop offset="1" stop-color="#3fd0ff"/></linearGradient>
<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3e6ee"/></linearGradient>
<linearGradient id="ember" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".5" stop-color="#ff6a5c"/><stop offset="1" stop-color="#e0408a"/></linearGradient>
<linearGradient id="ocean" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b3a8f"/><stop offset="1" stop-color="#19c2c9"/></linearGradient>
<linearGradient id="mintg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ff0b0"/><stop offset="1" stop-color="#22b8cf"/></linearGradient>
<linearGradient id="violet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a1458"/><stop offset="1" stop-color="#7b3fe4"/></linearGradient>
<linearGradient id="graphite" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3f4b"/><stop offset="1" stop-color="#15171c"/></linearGradient>
<linearGradient id="oceang" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#19c2c9"/></linearGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>`;
const svg = (bg, glyph, sheen) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">${defs}<rect x="8" y="8" width="240" height="240" rx="64" fill="${bg}"/>${sheen ? '<rect x="8" y="8" width="240" height="240" rx="64" fill="url(#sheen)"/>' : ''}${glyph}</svg>`);
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4); let off = head.length;
  pngs.forEach(([s, b], i) => { const o = 6 + 16 * i; head[o] = s >= 256 ? 0 : s; head[o + 1] = s >= 256 ? 0 : s; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(b.length, o + 8); head.writeUInt32LE(off, o + 12); off += b.length; });
  return Buffer.concat([head, ...pngs.map(p => p[1])]);
}
(async () => {
  for (const [n, d] of Object.entries(D)) {
    const s = svg(d.bg, d.g, d.sheen);
    await sharp(s).png().toFile(path.join(out, n + '.png'));
    await sharp(s).grayscale().modulate({ brightness: 0.75 }).png().toFile(path.join(out, n + '-off.png'));
    const sizes = await Promise.all([256, 64, 48, 32, 16].map(async z => [z, await sharp(s).resize(z, z).png().toBuffer()]));
    fs.writeFileSync(path.join(out, n + '.ico'), ico(sizes));
  }
  console.log('icons ok');
})();
