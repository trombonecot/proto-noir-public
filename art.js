// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-10
// Original noir illustrations, written as SVG: hard light, flat ink shadows, two spot colours.
// Lettering is not in the SVG (an SVG image cannot use the game's fonts): the canvas adds it.
// No picture may tell more than its card's text: Toni never wears what the man on camera wears.
(() => {
const INK = '#131114', PAPER = '#ece3cf', RED = '#c4301c', AMBER = '#eeb02f';
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const dots = (id, col, r, gap, op) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="${gap / 2}" cy="${gap / 2}" r="${r}" fill="${col}" fill-opacity="${op}"/></pattern>`;
// a repeatable scatter, so every picture is the same every time
const scatter = (n, seed, f) => { let s = seed, out = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) out += f(r, i); return out; };

// ---- Portraits (200x240): a window-blind backdrop, light from the left ---------------------
function portrait(bg, inner) {
  return svg(200, 240, `<defs>${dots('d', INK, 1.7, 6, 0.55)}
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <mask id="m"><rect width="200" height="240" fill="url(#fade)"/></mask></defs>
    <rect width="200" height="240" fill="${bg}"/>
    <rect width="200" height="240" fill="url(#d)" mask="url(#m)"/>
    <g fill="${INK}" fill-opacity="0.42">${[-40, 2, 44, 86, 128, 170].map(y => `<path d="M0 ${y + 46} L200 ${y - 22} L200 ${y} L0 ${y + 68} Z"/>`).join('')}</g>
    ${inner}`);
}

const sergi = portrait('#b32a18', `
  <path d="M14 240 C20 196 52 184 78 176 L100 198 L122 176 C150 184 182 196 190 240 Z" fill="#1d1a20"/>
  <path d="M146 188 C170 198 184 212 190 240 L128 240 Z" fill="${INK}"/>
  <path d="M81 142 L81 182 L100 200 L119 182 L119 142 Z" fill="#c8936f"/>
  <path d="M96 168 C108 166 116 158 119 150 L119 182 L100 200 Z" fill="#5d342c"/>
  <path d="M77 175 L100 199 L86 218 L67 186 Z" fill="${PAPER}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M123 175 L100 199 L114 218 L133 186 Z" fill="#8f877a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M55 106 C47 100 46 118 58 126 Z" fill="#d6a983" stroke="${INK}" stroke-width="2"/>
  <path d="M146 106 C154 100 155 118 143 126 Z" fill="#5d342c" stroke="${INK}" stroke-width="2"/>
  <path d="M57 90 C57 58 76 44 101 44 C128 44 145 60 144 94 C143 124 137 144 123 158 L110 171 L91 171 L77 157 C64 143 57 120 57 90 Z" fill="#ecc9a2" stroke="${INK}" stroke-width="3"/>
  <path d="M110 50 C133 54 145 70 144 94 C143 124 137 144 123 158 L110 171 L97 171 C110 160 115 150 112 138 L102 134 L113 127 C108 112 105 98 113 87 C121 76 117 62 110 50 Z" fill="#7a4537"/>
  <path d="M77 138 C80 158 90 168 100 170 C110 168 122 156 125 138 C120 150 112 156 100 156 C90 156 82 150 77 138 Z" fill="${INK}" fill-opacity="0.22"/>
  <path d="M54 98 C46 56 68 30 106 31 C136 32 154 50 147 100 C142 84 141 70 132 63 C112 74 86 68 73 57 C64 66 59 78 54 98 Z" fill="${INK}"/>
  <path d="M68 52 C82 40 104 36 124 43 M76 56 C92 52 106 54 118 50" stroke="#8b93a6" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M66 91 L93 98 L92 93 L69 85 Z M109 98 L136 87 L133 83 L110 93 Z" fill="${INK}"/>
  <path d="M71 106 Q81 100 91 107 Q81 111 71 106 Z" fill="#f6efe0" stroke="${INK}" stroke-width="2"/>
  <path d="M111 107 Q121 100 131 105 Q121 111 111 107 Z" fill="#d9c7a8" stroke="${INK}" stroke-width="2"/>
  <circle cx="85" cy="106" r="3.2" fill="${INK}"/><circle cx="125" cy="106" r="3.2" fill="${INK}"/>
  <path d="M73 115 Q81 118 89 115 M114 115 Q122 118 130 114" stroke="${INK}" stroke-width="1.4" fill="none"/>
  <path d="M100 99 L94 128 L102 133" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
  <path d="M102 133 L113 127 L111 137 Z" fill="${INK}"/>
  <path d="M85 150 Q98 145 115 148 L118 151" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <path d="M93 157 Q101 160 108 156" stroke="#7a4537" stroke-width="2.4" fill="none"/>
  <path d="M65 74 C70 82 70 89 65 90 C60 89 60 83 65 74 Z" fill="#cfeaf2" stroke="${INK}" stroke-width="1.5"/>
`);

const nuria = portrait('#33566a', `
  <path d="M45 112 C37 54 68 28 102 29 C141 30 165 58 156 114 C153 138 164 156 150 170 C137 164 132 150 132 138 L68 138 C68 152 59 166 45 168 C36 152 48 134 45 112 Z" fill="${INK}"/>
  <path d="M22 240 C28 206 56 190 80 186 L120 186 C146 190 172 206 178 240 Z" fill="#a8321f" stroke="${INK}" stroke-width="3"/>
  <path d="M130 190 C154 198 172 212 178 240 L118 240 C130 224 134 208 130 190 Z" fill="#5e1b12"/>
  <path d="M84 140 L84 180 L116 180 L116 140 Z" fill="#cf9d7b"/><path d="M100 168 L116 150 L116 180 L100 180 Z" fill="#6b3d33"/>
  <path d="M79 176 C92 184 108 184 121 176 L123 192 C108 200 92 200 77 192 Z" fill="#c43c28" stroke="${INK}" stroke-width="2.5"/>
  <path d="M64 90 C64 66 80 54 101 54 C124 54 138 68 137 94 C136 122 127 141 114 153 C108 160 104 162 100 162 C95 162 90 159 83 153 C71 141 64 118 64 90 Z" fill="#f2d6b3" stroke="${INK}" stroke-width="2.6"/>
  <path d="M111 59 C128 65 138 76 137 94 C136 122 127 141 114 153 C108 160 104 162 100 162 C111 150 115 139 112 126 C108 113 106 101 112 90 C119 79 117 68 111 59 Z" fill="#87513f"/>
  <path d="M60 98 C58 60 82 44 107 45 C130 46 145 64 141 94 C125 88 110 74 104 60 C94 77 78 90 60 98 Z" fill="${INK}"/>
  <path d="M72 62 C82 51 96 47 108 49 M118 52 C130 58 137 68 138 80" stroke="#8b93a6" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M72 93 Q82 87 93 93 M110 93 Q121 87 131 93" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
  <path d="M74 104 Q83 98 92 104 Q83 109 74 104 Z" fill="#fbf4e6"/><path d="M111 104 Q120 98 129 104 Q120 109 111 104 Z" fill="#ddc9a9"/>
  <circle cx="83" cy="103.5" r="3.1" fill="${INK}"/><circle cx="120" cy="103.5" r="3.1" fill="${INK}"/>
  <path d="M72 103 Q83 95 94 103 L96 100 M109 103 Q120 95 131 103 L134 100" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M101 104 L97 125 L103 127" stroke="${INK}" stroke-width="2" fill="none"/>
  <path d="M88 141 Q95 135 101 139 Q106 135 114 141 Q101 151 88 141 Z" fill="#b1291a" stroke="${INK}" stroke-width="1.6"/>
  <path d="M88 141 L114 141" stroke="${INK}" stroke-width="1.4"/>
  <path d="M79 112 C82 118 82 124 79 125 C75 124 75 118 79 112 Z" fill="#cfeaf2" stroke="${INK}" stroke-width="1"/>
  <circle cx="62" cy="128" r="5" fill="${AMBER}" stroke="${INK}" stroke-width="2"/>
`);

const toni = portrait('#c98a22', `
  <path d="M0 240 C4 192 44 170 74 166 L126 166 C158 170 198 192 200 240 Z" fill="#3f5a54" stroke="${INK}" stroke-width="3"/>
  <g stroke="${INK}" stroke-width="5" stroke-opacity="0.45"><path d="M22 192 L40 240 M52 176 L62 240 M142 176 L136 240 M176 192 L160 240 M8 214 L192 214 M30 188 L170 188"/></g>
  <path d="M138 172 C170 182 196 204 200 240 L128 240 Z" fill="${INK}" fill-opacity="0.6"/>
  <path d="M76 140 L74 176 C90 190 112 190 126 176 L124 140 Z" fill="#c8895f"/><path d="M100 176 L124 150 L126 176 L108 186 Z" fill="#6d3a28"/>
  <path d="M72 170 L100 192 L82 204 L64 180 Z M128 170 L100 192 L118 204 L136 180 Z" fill="#4d6d66" stroke="${INK}" stroke-width="2.5"/>
  <path d="M51 106 C40 98 40 122 55 128 Z" fill="#dca57f" stroke="${INK}" stroke-width="2"/>
  <path d="M149 106 C160 98 160 122 145 128 Z" fill="#6d3a28" stroke="${INK}" stroke-width="2"/>
  <path d="M52 96 C52 60 74 42 100 42 C128 42 150 60 148 98 C151 134 141 160 119 173 C108 179 92 179 81 173 C59 160 49 132 52 96 Z" fill="#e6b389" stroke="${INK}" stroke-width="3"/>
  <path d="M116 46 C138 56 150 72 148 98 C151 134 141 160 119 173 C108 179 98 179 91 176 C113 167 124 150 119 134 C114 121 110 108 118 95 C126 80 124 62 116 46 Z" fill="#8a4a32"/>
  <path d="M53 100 C50 76 58 66 66 60 C62 76 64 88 62 102 Z M147 100 C150 76 142 66 134 60 C138 76 136 88 138 102 Z" fill="#4a3b33"/>
  <path d="M74 58 C86 50 98 49 110 52" stroke="#f6d9ba" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M76 74 Q92 70 106 74 M82 82 Q96 79 108 82" stroke="${INK}" stroke-width="1.5" fill="none" stroke-opacity="0.6"/>
  <path d="M64 96 L92 98 L93 106 L66 103 Z M108 98 L136 94 L135 102 L108 106 Z" fill="#33261f"/>
  <path d="M72 111 Q81 107 90 111 Q81 115 72 111 Z M111 111 Q120 107 129 110 Q120 115 111 111 Z" fill="#f4e8d4" stroke="${INK}" stroke-width="1.8"/>
  <circle cx="82" cy="111" r="2.6" fill="${INK}"/><circle cx="120" cy="111" r="2.6" fill="${INK}"/>
  <path d="M97 108 C96 122 86 128 91 136 C97 141 107 140 112 134" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M68 150 C78 136 94 137 101 142 C108 137 124 136 134 151 C121 147 111 153 101 149 C91 153 81 147 68 150 Z" fill="#33261f" stroke="${INK}" stroke-width="1.5"/>
  <path d="M85 162 Q101 154 117 163" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${scatter(80, 41, r => `<circle cx="${66 + r() * 70}" cy="${146 + r() * 26}" r="0.9" fill="${INK}" fill-opacity="0.55"/>`)}
`);

const ramon = portrait('#22344a', `
  <path d="M18 240 C24 200 54 184 80 180 L120 180 C146 184 176 200 184 240 Z" fill="#e8b92c" stroke="${INK}" stroke-width="3"/>
  <path d="M136 186 C160 196 178 214 184 240 L120 240 C134 222 140 204 136 186 Z" fill="#8a6612"/>
  <path d="M100 196 L100 240" stroke="${INK}" stroke-width="3.5"/><path d="M95 204 L105 204 L100 214 Z" fill="${PAPER}"/>
  <path d="M82 142 L82 182 L100 196 L118 182 L118 142 Z" fill="#c8936f"/>
  <path d="M80 178 L100 197 L120 178" stroke="${INK}" stroke-width="6" fill="none"/>
  <path d="M59 104 C48 96 49 118 62 126 Z" fill="#dcae88" stroke="${INK}" stroke-width="2"/><path d="M142 104 C153 96 152 118 139 126 Z" fill="#6e4032" stroke="${INK}" stroke-width="2"/>
  <path d="M60 92 C60 60 78 46 101 46 C126 46 142 62 141 96 C140 128 132 150 118 163 C108 172 93 172 83 163 C69 150 60 124 60 92 Z" fill="#eccaa4" stroke="${INK}" stroke-width="3"/>
  <path d="M113 50 C131 57 142 74 141 96 C140 128 132 150 118 163 C108 172 100 172 94 170 C110 160 118 146 115 130 C111 117 107 104 113 92 C121 78 119 62 113 50 Z" fill="#82503e"/>
  <path d="M59 100 C50 78 58 60 72 56 C66 72 68 88 66 106 Z M142 100 C151 78 143 60 129 56 C135 72 133 88 135 106 Z" fill="#c9c5ba" stroke="${INK}" stroke-width="1.5"/>
  <path d="M78 66 Q96 61 112 66 M82 74 Q98 71 108 74" stroke="${INK}" stroke-width="1.4" fill="none" stroke-opacity="0.6"/>
  <path d="M64 124 C68 154 84 175 101 177 C119 175 133 154 137 124 C127 138 117 135 101 137 C85 135 75 138 64 124 Z" fill="#ded9cc" stroke="${INK}" stroke-width="2"/>
  <path d="M116 138 C126 138 132 132 137 124 C133 154 119 175 101 177 C112 166 118 152 116 138 Z" fill="#8f8a80"/>
  <path d="M86 149 Q101 158 116 148" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M72 91 Q82 86 92 91 M110 91 Q120 86 130 91" stroke="#d8d4ca" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="82" cy="103" r="2.8" fill="${INK}"/><circle cx="120" cy="103" r="2.8" fill="${INK}"/>
  <g fill="#cfe4ee" fill-opacity="0.18" stroke="${INK}" stroke-width="3"><rect x="68" y="94" width="28" height="19" rx="8"/><rect x="106" y="94" width="28" height="19" rx="8"/></g>
  <path d="M96 101 Q101 98 106 101 M68 100 L60 106 M134 100 L142 106" stroke="${INK}" stroke-width="2.5" fill="none"/>
  <path d="M73 99 L80 96 M111 99 L118 96" stroke="#fff" stroke-width="2" stroke-opacity="0.8"/>
  <path d="M101 106 L96 126 Q101 131 108 127" stroke="${INK}" stroke-width="2.4" fill="none"/>
`);

const anonymous = portrait('#5c564e', `
  <path d="M16 240 C22 198 54 182 80 178 L120 178 C148 182 178 198 184 240 Z" fill="${INK}"/>
  <path d="M60 96 C60 62 78 48 100 48 C124 48 142 62 140 96 C139 130 124 162 100 172 C76 162 61 130 60 96 Z" fill="${INK}"/>
`);

// ---- The bike in the ditch (400x225) ------------------------------------------------------
const bike = (x, y, r, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <g stroke="${INK}" stroke-width="10"><path d="M-96 4 C-96 -22 -70 -34 -50 -26 C-30 -18 -24 6 -36 22 C-48 38 -62 22 -74 30 C-90 34 -96 20 -96 4 Z"/><circle cx="66" cy="2" r="34"/></g>
  <g stroke="#9ea8ae" stroke-width="2.4"><path d="M-96 4 C-96 -22 -70 -34 -50 -26 C-30 -18 -24 6 -36 22 C-48 38 -62 22 -74 30 C-90 34 -96 20 -96 4 Z"/><circle cx="66" cy="2" r="34"/></g>
  <g stroke="#9ea8ae" stroke-width="1.2" stroke-opacity="0.8"><path d="M66 -32 L66 36 M32 2 L100 2 M42 -22 L90 26 M90 -22 L42 26 M-62 0 L-90 -14 M-62 0 L-40 -22 M-62 0 L-38 18 M-62 0 L-82 28"/></g>
  <g stroke="${INK}" stroke-width="12"><path d="M-62 0 L-8 2 L40 -42 L-22 -44 Z M-8 2 L-27 -60 M40 -42 L66 2 M40 -42 L45 -60 L62 -62"/></g>
  <g stroke="${RED}" stroke-width="6"><path d="M-62 0 L-8 2 L40 -42 L-22 -44 Z M-8 2 L-27 -60 M40 -42 L66 2 M40 -42 L45 -60"/></g>
  <path d="M-40 -61 L-14 -63" stroke="${INK}" stroke-width="9"/>
  <path d="M45 -60 C58 -66 70 -62 68 -50" stroke="${INK}" stroke-width="7"/>
  <circle cx="-8" cy="2" r="9" fill="${INK}" stroke="#9ea8ae" stroke-width="2"/>
  <rect x="48" y="-72" width="15" height="10" rx="2" fill="#1d1d20" stroke="${PAPER}" stroke-width="1.5"/>
  <path d="M-44 -58 L-52 -66 M-48 -52 L-60 -52 M-42 -50 L-48 -40" stroke="#ff6a4a" stroke-width="2.5"/>
  <circle cx="-40" cy="-56" r="4" fill="${RED}" stroke="none"/>
</g>`;
const marker = (x, y) => `<path d="M${x - 17} ${y + 24} L${x} ${y - 8} L${x + 17} ${y + 24} Z" fill="${AMBER}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x} ${y - 8} L${x + 17} ${y + 24} L${x + 25} ${y + 19} Z" fill="#8a6412" stroke="${INK}" stroke-width="2"/>`;
const asphalt = seed => scatter(520, seed, r => { const x = r() * 400, y = r() * 225, s = 0.6 + r() * 1.6; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(1)}" fill="${r() > 0.5 ? '#8b98a2' : '#05070a'}" fill-opacity="0.34"/>`; });
const torch = (cx, cy, r) => `<radialGradient id="t" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#dfe9ee" stop-opacity="0.34"/><stop offset="0.55" stop-color="#dfe9ee" stop-opacity="0.1"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>`;

const bici = svg(400, 225, `<defs>${torch(190, 150, 230)}${dots('d', INK, 1.4, 5, 0.6)}</defs>
  
  <path d="M0 44 L400 20" stroke="${PAPER}" stroke-width="4" stroke-dasharray="34 24"/>
  <path d="M0 140 C110 112 260 118 400 128" stroke="${PAPER}" stroke-width="5" fill="none" stroke-opacity="0.85"/>
  <path d="M0 150 C110 122 260 128 400 138 L400 225 L0 225 Z" fill="#1c261d" fill-opacity="0.72"/>
  <path d="M0 190 C120 170 280 176 400 188 L400 225 L0 225 Z" fill="url(#d)"/>
  ${scatter(150, 23, r => { const x = r() * 400, y = 150 + r() * 75; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q ${(r() * 6 - 3).toFixed(0)} -9 ${(r() * 12 - 6).toFixed(0)} -15" stroke="${r() > 0.6 ? '#5f7048' : '#0b100b'}" stroke-width="1.8" fill="none"/>`; })}
  <ellipse cx="190" cy="186" rx="118" ry="20" fill="#000" fill-opacity="0.5"/>
  ${bike(188, 164, -11, 1.06)}
  ${marker(76, 96)}
  <rect width="400" height="225" fill="url(#t)"/>
  <path d="M244 94 L282 36" stroke="${PAPER}" stroke-width="2" stroke-dasharray="4 4"/>
  <rect x="276" y="14" width="112" height="72" rx="10" fill="${INK}" stroke="${PAPER}" stroke-width="2.5"/>
  <rect x="285" y="23" width="94" height="54" rx="3" fill="#b8d3a0"/>
`);

const restes = svg(400, 225, `<defs>${torch(180, 125, 220)}</defs>
  
  <path d="M0 40 L400 30" stroke="${PAPER}" stroke-width="6" stroke-opacity="0.9"/>
  <path d="M30 190 C100 150 200 160 300 128" stroke="#000" stroke-width="16" stroke-opacity="0.16" fill="none"/>
  ${[[118, 118, 1.6, 0], [152, 96, 1.1, 40], [170, 142, 2, 110], [214, 112, 1.3, 200], [92, 152, 1.2, 300], [240, 152, 1, 70], [192, 172, 1.4, 150], [135, 172, 0.8, 20], [226, 84, 0.7, 260]].map(([x, y, k, a]) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-12 4 L-2 -10 L13 -3 L7 3 L10 10 Z" fill="#000" fill-opacity="0.5" transform="translate(3 4)"/><path d="M-12 4 L-2 -10 L13 -3 L7 3 L10 10 Z" fill="#cfe3ec" fill-opacity="0.85" stroke="#fff" stroke-width="1"/><path d="M-2 -10 L1 1 L-12 4 M1 1 L10 10" stroke="#6f8996" stroke-width="1" fill="none"/></g>`).join('')}
  ${scatter(70, 5, r => `<circle cx="${(80 + r() * 190).toFixed(0)}" cy="${(80 + r() * 105).toFixed(0)}" r="${(0.6 + r() * 1.4).toFixed(1)}" fill="#eef8ff"/>`)}
  <g transform="translate(298 124) rotate(17)">
    <path d="M-58 -12 L40 -20 L56 -6 L48 14 L18 10 L8 20 L-20 12 L-52 18 L-44 4 Z" fill="#000" fill-opacity="0.5" transform="translate(6 9)"/>
    <path d="M-58 -12 L40 -20 L56 -6 L48 14 L18 10 L8 20 L-20 12 L-52 18 L-44 4 Z" fill="#8d979f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-54 -8 L40 -16 L52 -6" stroke="#d7dee2" stroke-width="3" fill="none"/>
    <path d="M-44 6 L46 3 L48 13 L18 9 L8 19 L-20 11 L-50 16 Z" fill="#4b545c"/>
  </g>
  ${marker(64, 76)}
  <rect width="400" height="225" fill="url(#t)"/>
  <rect x="34" y="198" width="130" height="13" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
  ${Array.from({ length: 13 }, (_, i) => `<path d="M${44 + i * 9.6} 198 v${i % 5 ? 5 : 9}" stroke="${INK}" stroke-width="1.4"/>`).join('')}
`);

// ---- The cycling club's breakfast (400x225) -------------------------------------------------
const rider = (x, y, shirt, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${INK}" stroke-width="3" stroke-linejoin="round">
  <path d="M-26 62 C-26 24 -16 12 0 12 C16 12 26 24 26 62 Z" fill="${shirt}"/>
  <path d="M8 16 C20 24 26 38 26 62 L12 62 Z" fill="${INK}" fill-opacity="0.35" stroke="none"/>
  <circle cx="0" cy="-5" r="15" fill="#e6bd96"/>
  <path d="M-16 -8 C-14 -28 14 -28 16 -8 C6 -14 -6 -14 -16 -8 Z" fill="#2a2220"/>
  <path d="M-6 -3 h2 M5 -3 h2 M-6 5 q6 5 12 0" fill="none" stroke-width="2"/></g>`;
const esmorzar = svg(400, 225, `<defs>${dots('d', '#8a3a20', 1.5, 6, 0.35)}</defs>
  <rect width="400" height="225" fill="#d9a85a"/><rect width="400" height="130" fill="url(#d)"/>
  <circle cx="320" cy="48" r="30" fill="${PAPER}"/>
  <path d="M0 118 L60 82 L110 108 L170 70 L240 110 L300 86 L400 120 L400 225 L0 225 Z" fill="#4c5a45"/>
  <path d="M0 148 L400 140 L400 225 L0 225 Z" fill="#2f3a2e"/>
  ${rider(92, 96, '#e8b92c', 1)}${rider(150, 104, '#b43a26', 0.95)}${rider(205, 94, '#3d6684', 1.04)}${rider(262, 103, '#e8b92c', 0.96)}${rider(318, 97, '#56774a', 1)}
  <path d="M48 150 L356 150 L372 170 L32 170 Z" fill="#9a6c42" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M60 170 L52 225 M344 170 L354 225" stroke="${INK}" stroke-width="8"/>
  ${[96, 152, 214, 268, 318].map((x, i) => `<ellipse cx="${x}" cy="158" rx="16" ry="5" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><path d="M${x - 8} 155 q8 -12 16 0 Z" fill="${i % 2 ? '#c98a42' : '#a85a2c'}" stroke="${INK}" stroke-width="1.5"/>`).join('')}
  <path d="M236 134 L240 158 L252 158 L256 134 Z" fill="#7a1f14" stroke="${INK}" stroke-width="2.5"/>
`);

// ---- The title: the bend at dawn, the mill, a bicycle, two tail lights going away ----------
const pine = (x, y, h, col) => `<path d="M${x} ${y - h} L${x + h * 0.13} ${y - h * 0.7} L${x + h * 0.07} ${y - h * 0.7} L${x + h * 0.2} ${y - h * 0.42} L${x + h * 0.11} ${y - h * 0.42} L${x + h * 0.27} ${y - h * 0.08} L${x + h * 0.03} ${y - h * 0.08} L${x + h * 0.03} ${y} L${x - h * 0.03} ${y} L${x - h * 0.03} ${y - h * 0.08} L${x - h * 0.27} ${y - h * 0.08} L${x - h * 0.11} ${y - h * 0.42} L${x - h * 0.2} ${y - h * 0.42} L${x - h * 0.07} ${y - h * 0.7} L${x - h * 0.13} ${y - h * 0.7} Z" fill="${col}"/>`;
const title = svg(1280, 720, `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1019"/><stop offset="0.3" stop-color="#22344a"/><stop offset="0.48" stop-color="#8a3a2c"/><stop offset="0.57" stop-color="#e0662a"/><stop offset="0.66" stop-color="#f0a23a"/></linearGradient>
  ${dots('d', '#05060a', 2.6, 9, 0.75)}${dots('d2', PAPER, 1.6, 8, 0.5)}
  <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.6" stop-color="#000"/></linearGradient>
  <mask id="top"><rect width="1280" height="720" fill="url(#fade)"/></mask>
  <radialGradient id="moon" cx="930" cy="150" r="190" gradientUnits="userSpaceOnUse"><stop offset="0.3" stop-color="${PAPER}" stop-opacity="0.35"/><stop offset="1" stop-color="${PAPER}" stop-opacity="0"/></radialGradient>
  <radialGradient id="red" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff3b22" stop-opacity="0.95"/><stop offset="1" stop-color="#ff3b22" stop-opacity="0"/></radialGradient>
  <linearGradient id="beam" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0.4"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#sky)"/>
  <rect width="1280" height="520" fill="url(#d)" mask="url(#top)"/>
  <circle cx="930" cy="150" r="190" fill="url(#moon)"/>
  <circle cx="930" cy="150" r="78" fill="${PAPER}"/>
  <circle cx="906" cy="132" r="15" fill="#cfc4a8"/><circle cx="952" cy="176" r="23" fill="#cfc4a8"/><circle cx="958" cy="122" r="8" fill="#cfc4a8"/>
  <path d="M760 196 C860 170 900 206 1000 184 C1060 172 1100 196 1180 182 L1180 196 C1100 214 1050 192 990 208 C900 228 850 196 760 214 Z" fill="#1b2838"/>
  <path d="M0 430 L120 372 L230 410 L360 344 L500 420 L640 378 L780 428 L930 356 L1060 410 L1190 350 L1280 392 L1280 720 L0 720 Z" fill="#38303f"/>
  <path d="M0 486 L150 440 L330 492 L520 436 L700 492 L880 448 L1040 486 L1280 428 L1280 720 L0 720 Z" fill="#1a1c28"/>
  ${scatter(34, 77, r => { const x = r() * 640; return pine(x.toFixed(0), (478 + r() * 36).toFixed(0), 40 + r() * 52, '#0b0e14'); })}
  <g fill="#090a0f">
    <path d="M944 500 L944 300 L956 300 L956 276 L972 276 L972 300 L988 300 L988 276 L1004 276 L1004 300 L1020 300 L1020 500 Z"/>
    <path d="M1012 500 L1012 372 L1096 318 L1186 372 L1186 500 Z"/>
    <path d="M1002 378 L1096 308 L1196 378 L1188 386 L1096 322 L1010 386 Z"/>
    <rect x="1140" y="318" width="16" height="42"/>
  </g>
  <rect x="1066" y="402" width="30" height="38" fill="${AMBER}"/><path d="M1081 402 V440 M1066 421 H1096" stroke="#090a0f" stroke-width="3"/>
  <rect x="970" y="332" width="14" height="22" fill="#6d4a12"/>
  <g stroke="#090a0f" fill="none"><circle cx="926" cy="462" r="52" stroke-width="9"/><circle cx="926" cy="462" r="36" stroke-width="4"/><path d="M926 410 V514 M874 462 H978 M889 425 L963 499 M963 425 L889 499" stroke-width="5"/></g>
  <path d="M1152 318 C1140 290 1170 280 1156 250 C1146 228 1166 212 1160 192" stroke="#3a4152" stroke-width="9" fill="none" stroke-linecap="round" stroke-opacity="0.7"/>
  ${[[860, 514, 120], [1230, 520, 180], [1185, 505, 110], [790, 505, 76], [1272, 500, 130], [1215, 500, 92]].map(([x, y, h]) => pine(x, y, h, '#07090d')).join('')}
  <path d="M0 504 C300 484 600 520 900 504 C1060 496 1180 510 1280 500 L1280 720 L0 720 Z" fill="#0a0c11"/>
  <path d="M300 720 C520 640 900 640 900 590 C900 556 760 546 690 528 C650 518 676 508 730 504 L746 504 C714 512 716 518 752 524 C850 540 1080 548 1090 600 C1100 660 960 690 940 720 Z" fill="#232a35"/>
  <path d="M300 720 C520 640 900 640 900 590 C900 556 760 546 690 528 C650 518 676 508 730 504" stroke="${PAPER}" stroke-width="3" fill="none" stroke-opacity="0.8"/>
  <path d="M940 720 C960 690 1100 660 1090 600 C1080 548 850 540 752 524 C716 518 714 512 746 504" stroke="${PAPER}" stroke-width="3" fill="none" stroke-opacity="0.45"/>
  <path d="M620 720 C750 668 1000 652 996 598 C992 548 800 540 718 522 C694 516 702 510 736 505" stroke="${AMBER}" stroke-width="4" fill="none" stroke-dasharray="26 18"/>
  ${[[1082, 568], [1096, 596], [1086, 628], [1052, 656], [1010, 682]].map(([x, y], i) => `<path d="M${x + 14} ${y} v${-20 - i * 5}" stroke="#05060a" stroke-width="${6 + i}"/><rect x="${x + 11 - i / 2}" y="${y - 20 - i * 5}" width="${6 + i}" height="${5 + i}" fill="${RED}"/>`).join('')}
  <circle cx="716" cy="510" r="17" fill="url(#red)"/><circle cx="736" cy="510" r="17" fill="url(#red)"/>
  <circle cx="716" cy="510" r="3.5" fill="#ffd2c4"/><circle cx="736" cy="510" r="3.5" fill="#ffd2c4"/>
  <path d="M716 514 L690 560 M736 514 L748 556" stroke="#ff3b22" stroke-width="3" stroke-opacity="0.45"/>
  <path d="M560 720 L1030 560 L1180 720 Z" fill="url(#beam)" opacity="0.55"/>
  <ellipse cx="820" cy="682" rx="150" ry="20" fill="#000" fill-opacity="0.65"/>
  ${bike(812, 650, -12, 1.35)}
  <circle cx="758" cy="577" r="42" fill="url(#red)" opacity="0.85"/>
  <g transform="translate(985 668) rotate(24)"><path d="M-30 8 C-30 -24 26 -28 32 4 L20 10 L8 4 L-6 12 L-18 6 Z" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/><path d="M-16 -6 L-2 -14 M2 -4 L16 -12" stroke="${INK}" stroke-width="4"/></g>
  ${scatter(46, 19, r => { const x = 860 + r() * 190, y = 636 + r() * 66, s = 2 + r() * 6; return `<path d="M${x} ${y} l${s} ${-s * 0.6} l${s * 0.3} ${s}Z" fill="#dcebf2" fill-opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`; })}
  <rect y="440" width="1280" height="280" fill="url(#d)" opacity="0.35"/>
`);

// ---- «Sang i tinta»: everything turns black, white and grey; only the clue stays red -------
const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
const RED_STAYS = ['#c4301c', '#ff6a4a', '#ff3b22', '#b1291a']; // the bike, its lights, the tail lights, a mouth
const mono = (s, keep = {}) => s.replace(/#[0-9a-f]{6}/gi, h => {
  const k = h.toLowerCase(); if (keep[k]) return keep[k]; if (RED_STAYS.includes(k)) return '#d3140a';
  const l = lum(k); return l > 0.6 ? '#f4f2ec' : l > 0.33 ? '#8b8882' : l > 0.19 ? '#3b3a38' : '#070707';
});
// portraits: a dark room, bars of white light behind
const face = (s, keep) => mono(s.replace(/<rect width="200" height="240" fill="#[0-9a-f]{6}"\/>/, '<rect width="200" height="240" fill="#2e2d2b"/>'), { '#2e2d2b': '#2c2c2c', ...keep })
  .replace('<g fill="#070707" fill-opacity="0.42">', '<g fill="#f4f2ec" fill-opacity="0.13">');
const nightSky = '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070707"/><stop offset="0.25" stop-color="#131313"/><stop offset="0.43" stop-color="#6b6963"/><stop offset="0.55" stop-color="#d8d5cd"/></linearGradient>';
const scene = { '#2b343d': '#1e1e1e', '#1c261d': '#0e0e0e', '#5f7048': '#76746f', '#8b98a2': '#807e79' };
// the same person with no backdrop, for the interview room
const cutOut = s => s.replace(/<rect width="200" height="240" fill="#[0-9a-f]{6}"\/>\s*<rect width="200" height="240" fill="url\(#d\)" mask="url\(#m\)"\/>\s*<g fill="#131114" fill-opacity="0\.42">.*?<\/g>/s, '');
window.ART_SVG = {
  title: mono(title.replace(/<linearGradient id="sky".*?<\/linearGradient>/s, '@@SKY@@'), { '#232a35': '#242424', '#38303f': '#1a1a1a', '#1a1c28': '#0d0d0d', '#cfc4a8': '#c9c6be', '#1b2838': '#161616', '#3a4152': '#4a4a4a' }).replace('@@SKY@@', nightSky),
  bici: mono(bici, scene), restes: mono(restes, scene),
  esmorzar: mono(esmorzar, { '#d9a85a': '#b4b1a9', '#4c5a45': '#4c4b48', '#2f3a2e': '#222222', '#9a6c42': '#6d6b66', '#e8b92c': '#e4e1da', '#b43a26': '#55534f', '#3d6684': '#33322f', '#56774a': '#8b8882' }),
  sergi: face(sergi), toni: face(toni), ramon: face(ramon), anonymous: face(anonymous),
  nuria: face(nuria, { '#a8321f': '#55534f', '#c43c28': '#6b6964', '#5e1b12': '#262524' }),
  sergi_retall: face(cutOut(sergi)), toni_retall: face(cutOut(toni)), ramon_retall: face(cutOut(ramon)), anonymous_retall: face(cutOut(anonymous)),
  nuria_retall: face(cutOut(nuria), { '#a8321f': '#55534f', '#c43c28': '#6b6964', '#5e1b12': '#262524' }),
};
})();
