// cards.ts - UNO Card SVG Rendering Engine
// Faithful recreation of all UNO card types

export type UnoColor = 'red' | 'yellow' | 'green' | 'blue';
export type CardType = 'number' | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4';

export interface UnoCard {
  id: string;
  type: CardType;
  color: UnoColor | 'wild';
  value: number | null;
  label: string;
  photoDataUrl?: string;
}

const COLOR_MAP: Record<string, string> = {
  red: '#ED1C24',
  yellow: '#ffaa00',
  green: '#00A651',
  blue: '#0072BC',
  wild: '#1A1A1A',
};

// Generate the full deck of 108 UNO cards
export function generateDeck(): UnoCard[] {
  const deck: UnoCard[] = [];
  const colors: UnoColor[] = ['red', 'yellow', 'green', 'blue'];

  for (const color of colors) {
    deck.push({ id: `${color}-0-a`, type: 'number', color, value: 0, label: '0' });
    for (let n = 1; n <= 9; n++) {
      deck.push({ id: `${color}-${n}-a`, type: 'number', color, value: n, label: String(n) });
      deck.push({ id: `${color}-${n}-b`, type: 'number', color, value: n, label: String(n) });
    }
    deck.push({ id: `${color}-skip-a`, type: 'skip', color, value: null, label: 'Skip' });
    deck.push({ id: `${color}-skip-b`, type: 'skip', color, value: null, label: 'Skip' });
    deck.push({ id: `${color}-reverse-a`, type: 'reverse', color, value: null, label: 'Reverse' });
    deck.push({ id: `${color}-reverse-b`, type: 'reverse', color, value: null, label: 'Reverse' });
    deck.push({ id: `${color}-draw2-a`, type: 'draw2', color, value: null, label: '+2' });
    deck.push({ id: `${color}-draw2-b`, type: 'draw2', color, value: null, label: '+2' });
  }

  for (let i = 0; i < 4; i++) {
    deck.push({ id: `wild-${i}`, type: 'wild', color: 'wild', value: null, label: 'Wild' });
  }
  for (let i = 0; i < 4; i++) {
    deck.push({ id: `wild4-${i}`, type: 'wild4', color: 'wild', value: null, label: '+4' });
  }

  return deck;
}

// ===== MAIN RENDER FUNCTION =====
export function renderCard(card: UnoCard, size: number = 140): string {
  const w = size;
  const h = Math.round(size * 1.55);
  const bg = COLOR_MAP[card.color] || COLOR_MAP.wild;
  const r = w * 0.08; // corner radius

  const ovalCx = w / 2;
  const ovalCy = h / 2;
  const ovalRx = w * 0.36;
  const ovalRy = h * 0.33;

  const clipId = `clip-${card.id.replace(/[^a-zA-Z0-9]/g, '_')}`;
  const photoClipId = `pclip-${card.id.replace(/[^a-zA-Z0-9]/g, '_')}`;

  // Build symbol & corner content
  let centerContent = '';
  let cornerTL = '';
  let cornerBR = '';

  const cfs = w * 0.13; // corner font size
  const cx = w * 0.13;
  const cyTop = h * 0.12;

  switch (card.type) {
    case 'number':
      centerContent = numberCenter(card.value!, w, h, ovalCx, ovalCy, bg);
      cornerTL = numberCorner(cx, cyTop, cfs, card.value!);
      cornerBR = `<g transform="rotate(180, ${w - cx}, ${h - cyTop})">${numberCorner(w - cx, h - cyTop, cfs, card.value!)}</g>`;
      break;
    case 'skip':
      centerContent = skipCenter(w, h, ovalCx, ovalCy, ovalRx, ovalRy, bg);
      cornerTL = skipCorner(cx, cyTop, cfs * 0.8);
      cornerBR = `<g transform="rotate(180, ${w - cx}, ${h - cyTop})">${skipCorner(w - cx, h - cyTop, cfs * 0.8)}</g>`;
      break;
    case 'reverse':
      centerContent = reverseCenter(w, h, ovalCx, ovalCy, ovalRx, ovalRy, bg);
      cornerTL = reverseCorner(cx, cyTop, cfs * 0.65);
      cornerBR = `<g transform="rotate(180, ${w - cx}, ${h - cyTop})">${reverseCorner(w - cx, h - cyTop, cfs * 0.65)}</g>`;
      break;
    case 'draw2':
      centerContent = draw2Center(w, h, ovalCx, ovalCy, ovalRx, ovalRy, bg);
      cornerTL = `<text x="${cx}" y="${cyTop}" font-family="'Arial Black',sans-serif" font-size="${cfs * 0.8}" font-weight="900" fill="white" text-anchor="middle" dominant-baseline="central">+2</text>`;
      cornerBR = `<text x="${w - cx}" y="${h - cyTop}" font-family="'Arial Black',sans-serif" font-size="${cfs * 0.8}" font-weight="900" fill="white" text-anchor="middle" dominant-baseline="central" transform="rotate(180, ${w - cx}, ${h - cyTop})">+2</text>`;
      break;
    case 'wild':
      centerContent = wildCenter(w, h, ovalCx, ovalCy, ovalRx, ovalRy);
      break;
    case 'wild4':
      centerContent = wild4Center(w, h, ovalCx, ovalCy, ovalRx, ovalRy);
      cornerTL = `<text x="${cx}" y="${cyTop}" font-family="'Arial Black',sans-serif" font-size="${cfs * 0.75}" font-weight="900" fill="white" text-anchor="middle" dominant-baseline="central">+4</text>`;
      cornerBR = `<text x="${w - cx}" y="${h - cyTop}" font-family="'Arial Black',sans-serif" font-size="${cfs * 0.75}" font-weight="900" fill="white" text-anchor="middle" dominant-baseline="central" transform="rotate(180, ${w - cx}, ${h - cyTop})">+4</text>`;
      break;
  }

  // Photo overlay
  const photoContent = card.photoDataUrl ? `
    <clipPath id="${photoClipId}">
      <ellipse cx="${ovalCx}" cy="${ovalCy}" rx="${ovalRx - 2}" ry="${ovalRy - 2}" transform="rotate(-12, ${ovalCx}, ${ovalCy})" />
    </clipPath>
    <image href="${card.photoDataUrl}" x="${ovalCx - ovalRx}" y="${ovalCy - ovalRy}" 
           width="${ovalRx * 2}" height="${ovalRy * 2}" 
           preserveAspectRatio="xMidYMid slice" clip-path="url(#${photoClipId})" />
  ` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <clipPath id="${clipId}">
      <rect width="${w}" height="${h}" rx="${r}" ry="${r}" />
    </clipPath>
  </defs>
  <g clip-path="url(#${clipId})">
    <!-- Background -->
    <rect width="${w}" height="${h}" rx="${r}" ry="${r}" fill="${bg}" />
    
    <!-- White oval (tilted) -->
    <ellipse cx="${ovalCx}" cy="${ovalCy}" rx="${ovalRx}" ry="${ovalRy}" fill="white" 
             transform="rotate(-12, ${ovalCx}, ${ovalCy})" />
    
    <!-- Center Symbol -->
    ${!card.photoDataUrl ? centerContent : ''}
    
    <!-- Photo if present -->
    ${photoContent}
    
    <!-- Corners -->
    ${cornerTL}
    ${cornerBR}
  </g>
</svg>`;
}

// ===== NUMBER CARDS =====
function numberCenter(value: number, w: number, h: number, cx: number, cy: number, cardColor: string): string {
  const fs = h * 0.42;
  // Real UNO: big number colored like the card, with dark shadow offset
  const needsUnderline = value === 6 || value === 9;
  const underline = needsUnderline
    ? `<line x1="${cx - fs * 0.22}" y1="${cy + fs * 0.38}" x2="${cx + fs * 0.22}" y2="${cy + fs * 0.38}" 
            stroke="${cardColor}" stroke-width="${fs * 0.04}" transform="rotate(-12, ${cx}, ${cy})" />`
    : '';

  return `
    <!-- Shadow -->
    <text x="${cx + 2}" y="${cy + fs * 0.06 + 2}" font-family="'Arial Black',sans-serif" font-size="${fs}" 
          font-weight="900" fill="rgba(0,0,0,0.2)" text-anchor="middle" dominant-baseline="central"
          transform="rotate(-12, ${cx + 2}, ${cy + 2})">${value}</text>
    <!-- Main number -->
    <text x="${cx}" y="${cy + fs * 0.06}" font-family="'Arial Black',sans-serif" font-size="${fs}" 
          font-weight="900" fill="${cardColor}" text-anchor="middle" dominant-baseline="central"
          transform="rotate(-12, ${cx}, ${cy})">${value}</text>
    ${underline}
  `;
}

function numberCorner(x: number, y: number, fs: number, value: number): string {
  return `<text x="${x}" y="${y}" font-family="'Arial Black',sans-serif" font-size="${fs}" 
          font-weight="900" fill="white" text-anchor="middle" dominant-baseline="central">${value}</text>`;
}

// ===== SKIP CARD =====
function skipCenter(w: number, h: number, cx: number, cy: number, rx: number, ry: number, cardColor: string): string {
  const r = Math.min(rx, ry) * 0.55;
  return `
    <g transform="rotate(-12, ${cx}, ${cy})">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${cardColor}" stroke-width="${r * 0.25}" />
      <line x1="${cx - r * 0.65}" y1="${cy + r * 0.65}" x2="${cx + r * 0.65}" y2="${cy - r * 0.65}" 
            stroke="${cardColor}" stroke-width="${r * 0.25}" stroke-linecap="round" />
    </g>
  `;
}

function skipCorner(x: number, y: number, size: number): string {
  return `
    <g>
      <circle cx="${x}" cy="${y}" r="${size}" fill="none" stroke="white" stroke-width="${size * 0.28}" />
      <line x1="${x - size * 0.6}" y1="${y + size * 0.6}" x2="${x + size * 0.6}" y2="${y - size * 0.6}" 
            stroke="white" stroke-width="${size * 0.28}" stroke-linecap="round" />
    </g>
  `;
}

// ===== REVERSE CARD =====
// Uses authentic UNO reverse card SVG paths, normalized from a 60x90 card space.
// The real UNO reverse has a curved white shape (like a yin-yang arc) with two curved arrows.
function reverseCenter(w: number, h: number, _cx: number, _cy: number, _rx: number, _ry: number, cardColor: string): string {
  // Scale from original 60x90 card to our w x h card
  const sx = w / 60;
  const sy = h / 90;

  return `
    <g transform="scale(${sx}, ${sy})">
      <!-- Arrow pointing up-right -->
      <path d="M30,28.75 l2.5,2.5 -10,10 c-2.5,2.5 -2.5,7.5 0,10 l5,-5 10,-10 2.5,2.5 0,-10 z" 
            fill="${cardColor}" />
      <!-- Arrow pointing down-left -->
      <path d="M30,61.25 l-2.5,-2.5 10,-10 c2.5,-2.5 2.5,-7.5 0,-10 l-5,5 -10,10 -2.5,-2.5 0,10 z" 
            fill="${cardColor}" />
    </g>
  `;
}

function reverseCorner(x: number, y: number, size: number): string {
  // Corner reverse arrows scaled to fit the corner area
  // Original corner arrows span ~10 units in y, center at ~15.625
  const s = size / 8; // scale factor relative to original ~16px arrows
  return `
    <g transform="translate(${x}, ${y}) scale(${s})">
      <!-- Small arrow up-right -->
      <path d="M0,-8.125 l1.25,1.25 -5,5 c-1.25,1.25 -1.25,3.75 0,5 l2.5,-2.5 5,-5 1.25,1.25 0,-5 z" fill="white" />
      <!-- Small arrow down-left -->
      <path d="M0,8.125 l-1.25,-1.25 5,-5 c1.25,-1.25 1.25,-3.75 0,-5 l-2.5,2.5 -5,5 -1.25,-1.25 0,5 z" fill="white" />
    </g>
  `;
}

// ===== DRAW TWO CARD =====
function draw2Center(w: number, h: number, cx: number, cy: number, rx: number, ry: number, cardColor: string): string {
  const cardW = rx * 0.48;
  const cardH = ry * 0.52;
  const offset = cardW * 0.28;

  return `
    <g transform="rotate(-12, ${cx}, ${cy})">
      <!-- Back card -->
      <rect x="${cx - cardW / 2 - offset}" y="${cy - cardH / 2 - offset * 0.5}" 
            width="${cardW}" height="${cardH}" rx="4" 
            fill="${cardColor}" stroke="white" stroke-width="2" opacity="0.6"/>
      <!-- Front card -->
      <rect x="${cx - cardW / 2 + offset}" y="${cy - cardH / 2 + offset * 0.5}" 
            width="${cardW}" height="${cardH}" rx="4" 
            fill="${cardColor}" stroke="white" stroke-width="2"/>
    </g>
  `;
}

// ===== WILD CARD =====
function wildCenter(w: number, h: number, cx: number, cy: number, rx: number, ry: number): string {
  const r = Math.min(rx, ry) * 0.5;
  const uid = `wc-${cx.toFixed(0)}-${cy.toFixed(0)}-${Math.random().toString(36).substr(2, 5)}`;
  return `
    <g transform="rotate(-12, ${cx}, ${cy})">
      <clipPath id="${uid}">
        <circle cx="${cx}" cy="${cy}" r="${r}" />
      </clipPath>
      <g clip-path="url(#${uid})">
        <!-- Red top-left -->
        <path d="M${cx},${cy} L${cx},${cy - r} A${r},${r} 0 0,0 ${cx - r},${cy} Z" fill="#ED1C24" />
        <!-- Yellow bottom-left -->
        <path d="M${cx},${cy} L${cx - r},${cy} A${r},${r} 0 0,0 ${cx},${cy + r} Z" fill="#FFDE00" />
        <!-- Green bottom-right -->
        <path d="M${cx},${cy} L${cx},${cy + r} A${r},${r} 0 0,0 ${cx + r},${cy} Z" fill="#00A651" />
        <!-- Blue top-right -->
        <path d="M${cx},${cy} L${cx + r},${cy} A${r},${r} 0 0,0 ${cx},${cy - r} Z" fill="#0072BC" />
      </g>
    </g>
  `;
}

// ===== WILD DRAW FOUR =====
function wild4Center(w: number, h: number, cx: number, cy: number, rx: number, ry: number): string {
  const cardW = rx * 0.35;
  const cardH = ry * 0.42;
  const colors = ['#ED1C24', '#FFDE00', '#00A651', '#0072BC'];
  const positions = [
    { x: -cardW * 0.45, y: -cardH * 0.35, rot: -12 },
    { x: cardW * 0.05, y: -cardH * 0.15, rot: -4 },
    { x: -cardW * 0.2, y: cardH * 0.08, rot: 4 },
    { x: cardW * 0.3, y: cardH * 0.25, rot: 10 },
  ];

  let result = `<g transform="rotate(-12, ${cx}, ${cy})">`;
  for (let i = 0; i < 4; i++) {
    const px = cx + positions[i].x - cardW / 2;
    const py = cy + positions[i].y - cardH / 2;
    const pcx = px + cardW / 2;
    const pcy = py + cardH / 2;
    result += `<rect x="${px}" y="${py}" width="${cardW}" height="${cardH}" rx="4" 
                     fill="${colors[i]}" stroke="white" stroke-width="2" 
                     transform="rotate(${positions[i].rot}, ${pcx}, ${pcy})" />`;
  }
  result += `</g>`;
  return result;
}

// ===== CARD BACK =====
export function renderCardBack(text: string = 'UNO', size: number = 140): string {
  const w = size;
  const h = Math.round(size * 1.55);
  const cx = w / 2;
  const cy = h / 2;
  const ovalRx = w * 0.4;
  const ovalRy = h * 0.36;
  const r = w * 0.08;

  const fontSize = Math.round(w * 0.28);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <clipPath id="bk-clip-${w}">
      <rect width="${w}" height="${h}" rx="${r}" ry="${r}" />
    </clipPath>
  </defs>
  <g clip-path="url(#bk-clip-${w})">
    <!-- Deep red background -->
    <rect width="${w}" height="${h}" rx="${r}" ry="${r}" fill="#C41E3A" />
    
    <!-- Inner border -->
    <rect x="${w * 0.06}" y="${h * 0.035}" width="${w * 0.88}" height="${h * 0.93}" 
          rx="${r * 0.8}" ry="${r * 0.8}" fill="none" stroke="#8B0000" stroke-width="2.5" />
    
    <!-- Black oval bg -->
    <ellipse cx="${cx}" cy="${cy}" rx="${ovalRx + 5}" ry="${ovalRy + 5}" fill="#1A1A1A" 
             transform="rotate(-18, ${cx}, ${cy})" />
    
    <!-- White oval -->
    <ellipse cx="${cx}" cy="${cy}" rx="${ovalRx}" ry="${ovalRy}" fill="white" 
             transform="rotate(-18, ${cx}, ${cy})" />
    
    <!-- Text with UNO style -->
    <text x="${cx}" y="${cy + fontSize * 0.08}" font-family="'Arial Black','Impact',sans-serif" font-size="${fontSize}" 
          font-weight="900" fill="#ED1C24" text-anchor="middle" dominant-baseline="central" 
          stroke="#FFD700" stroke-width="2" paint-order="stroke"
          transform="rotate(-18, ${cx}, ${cy})" letter-spacing="-1">${escapeHtml(text.toUpperCase())}</text>
  </g>
</svg>`;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
