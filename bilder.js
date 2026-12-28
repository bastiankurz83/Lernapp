// Bilder der App. Die Szenen und Nilo sind selbst gerenderte 3D-Bilder, die Wortbilder sind Fotos (CC BY 2.0) oder ebenfalls gerendert, siehe bildnachweis.txt.
const hex = e => [...e].filter(z => z !== '\ufe0f').map(z => z.codePointAt(0).toString(16)).join('-');
const BILDER = new Set([...WOERTER.map(w => hex(w.bild)), ...'📺🎮🍬🔧🍕🎁'.match(/./gu).map(hex)]);
const linie = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const B = {
  // Bild zu einem Zeichen. Zeichen ohne eigenes Bild (von Eltern eingetragen) bleiben Zeichen.
  pic: (e, k = '') => BILDER.has(hex(e)) ? `<img class="pic ${k}" src="bild/w/${hex(e)}.webp" alt="" draggable="false">` : `<span class="zeichen ${k}">${esc(e)}</span>`,
  stern: an => `<img class="${an ? '' : 'aus'}" src="bild/w/2b50.webp" alt="" draggable="false">`,
  marke: () => '<img class="marke" src="bild/marke.webp" alt="" draggable="false">',
  ton: () => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16 8.500a5 5 0 0 1 0 7M18.5 5.500a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  mik: () => '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="2" width="7" height="12" rx="3.500" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  stopp: () => '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/></svg>',
  pause: () => '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1.5" fill="currentColor"/></svg>',
  start: () => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',
  nochmal: () => linie('M5 12a7 7 0 1 0 2.500-5.300M5 4v4.500h4.500'),
  haus: () => linie('M3 12l9-8 9 8M6 10v10h12V10'),
  haken: () => linie('M4 13l5.5 5.5L20 7'),
  uhr: () => linie('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2'),
  krone: () => B.pic('👑'),
  feuer: (x, y, b) => `<i class="feuer" style="left:${x}%;bottom:${y}%;width:${b}%;animation-delay:-${(Math.random() * 1.4).toFixed(2)}s"></i>`,

  // Hausfront mit 4 Fenstern. Die ersten "aus" sind gelöscht.
  brand(aus, n = 4) {
    const br = 8.6, mitte = i => (1.3 + 2 * i) / br * 100, grenze = aus ? (.3 + 2 * aus) / br * 100 : 0;
    return `<div class="haus" role="img" aria-label="Noch ${n - aus} Feuer"><img src="bild/haus4-1.webp" alt=""><img class="drauf" src="bild/haus4-0.webp" alt="" style="clip-path:inset(0 ${100 - grenze}% 0 0)">${Array.from({ length: n - aus }, (_, i) => B.feuer(mitte(i + aus), 23, 21)).join('')}</div>`;
  },
  // Stadion. Maße in Prozent: Tor von 13 bis 87 (quer) und 26 bis 68 (hoch).
  tor: (kx = 50) => `<div class="arena"><img src="bild/stadion.webp" alt="" draggable="false"><img id="keeper" src="bild/nilo-hechtet.webp" alt="" draggable="false" style="left:${kx}%"><img id="b" src="bild/ball.webp" alt="" draggable="false"></div>`
};
// Zeichen der Einsatzkarten und Knöpfe
const I = {
  ohr: () => linie('M7 9a5 5 0 0 1 10 0c0 4-4 4.500-4 8a2.500 2.500 0 0 1-5 0M10 9.500a2 2 0 0 1 4 0'), lupe: () => linie('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L21 21'), zwei: () => linie('M4 5h6v14H4zM14 5h6v14h-6z'), stift: () => linie('M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'),
  hops: () => linie('M4 20h16M7 15l5-5 5 5M7 9l5-5 5 5'), tropfen: () => linie('M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3zM9 15a3 3 0 0 0 3 3'), krone: () => linie('M4 18h16M4 15L3 6l5 4 4-6 4 6 5-4-1 9z'),
  bau: () => linie('M15 3l6 6-3 3-6-6zM13.500 7.500L4 17v3h3l9.500-9.500'), lauf: () => linie('M13 4.500a1 1 0 1 0 2 0 1 1 0 0 0-2 0M7 11l4-3 4 2 1 3 3 1M11 8l-1 6 4 2 1 5M10 14l-2 3-4 1'), funk: () => linie('M8 8h8v13H8zM10 8V3M11 12h2M11 16h2M17 4a5 5 0 0 1 2 4'),
  ball: () => linie('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8l4 3-1.500 4.500h-5L8 11zM12 8V3.500M16 11l4.500-1M14.500 15.500l2.500 4M9.500 15.500L7 19.500M8 11l-4.500-1'), buch: () => linie('M12 6c-2-2-5-2.500-9-2.500V18c4 0 7 .5 9 2.500 2-2 5-2.500 9-2.500V3.500c-4 0-7 .5-9 2.500zM12 6v14'), geschenk: () => linie('M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-5 0-6-4-3.500-4S12 7 12 7zM12 7c5 0 6-4 3.500-4S12 7 12 7z'), weiter: () => linie('M9 5l7 7-7 7')
};
const RAENGE = [[0, 'Neu dabei'], [3, 'Helfer'], [7, 'Löscher'], [12, 'Retter'], [20, 'Leiter-Profi'], [30, 'Gruppenchef'], [45, 'Wachenchef'], [70, 'Lese-Held']];
