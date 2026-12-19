// Reach 42 + Storybook Art Layer: Painterly shaded interactive objects & expressive NPCs
window.GAME_ART = (function () {
  function defsSvg() {
    return `<defs>
      <filter id="objShadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#120c08" flood-opacity="0.52"/>
      </filter>
      <filter id="npcShadow" x="-30%" y="-20%" width="160%" height="150%">
        <feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#100906" flood-opacity="0.48"/>
      </filter>
      <filter id="goldAura" x="-45%" y="-45%" width="190%" height="190%">
        <feGaussianBlur stdDeviation="7" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>

      <!-- Rich Painterly Gradients (Upper-Left Key Light + Warm Rim) -->
      <linearGradient id="gPastry" x1="15%" y1="10%" x2="85%" y2="95%">
        <stop offset="0%" stop-color="#ffe19c"/>
        <stop offset="42%" stop-color="#e89a38"/>
        <stop offset="85%" stop-color="#a85a18"/>
        <stop offset="100%" stop-color="#7a3b0e"/>
      </linearGradient>
      <linearGradient id="gChoc" x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stop-color="#7d4a2b"/>
        <stop offset="55%" stop-color="#472412"/>
        <stop offset="100%" stop-color="#281108"/>
      </linearGradient>
      <linearGradient id="gCeramic" x1="15%" y1="10%" x2="88%" y2="90%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="52%" stop-color="#efe8dc"/>
        <stop offset="100%" stop-color="#b9ae9e"/>
      </linearGradient>
      <linearGradient id="gGlass" x1="10%" y1="0%" x2="90%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.88"/>
        <stop offset="40%" stop-color="#a8dff5" stop-opacity="0.52"/>
        <stop offset="100%" stop-color="#5ca4c4" stop-opacity="0.65"/>
      </linearGradient>
      <linearGradient id="gOrange" x1="15%" y1="5%" x2="85%" y2="95%">
        <stop offset="0%" stop-color="#ffcf54"/>
        <stop offset="50%" stop-color="#f58a1f"/>
        <stop offset="100%" stop-color="#b84a0b"/>
      </linearGradient>
      <linearGradient id="gBrass" x1="15%" y1="10%" x2="88%" y2="92%">
        <stop offset="0%" stop-color="#fff0a6"/>
        <stop offset="38%" stop-color="#e3b144"/>
        <stop offset="78%" stop-color="#9c6a18"/>
        <stop offset="100%" stop-color="#613d0a"/>
      </linearGradient>
      <linearGradient id="gSilver" x1="15%" y1="10%" x2="88%" y2="92%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="45%" stop-color="#cfd6df"/>
        <stop offset="100%" stop-color="#7c8796"/>
      </linearGradient>
      <linearGradient id="gRed" x1="20%" y1="10%" x2="85%" y2="92%">
        <stop offset="0%" stop-color="#ff8078"/>
        <stop offset="45%" stop-color="#d63638"/>
        <stop offset="100%" stop-color="#78131a"/>
      </linearGradient>
      <linearGradient id="gBlue" x1="20%" y1="10%" x2="85%" y2="92%">
        <stop offset="0%" stop-color="#8ed0ff"/>
        <stop offset="45%" stop-color="#2f7fd4"/>
        <stop offset="100%" stop-color="#173e75"/>
      </linearGradient>
      <linearGradient id="gWood" x1="15%" y1="10%" x2="85%" y2="95%">
        <stop offset="0%" stop-color="#c98e55"/>
        <stop offset="50%" stop-color="#8f5829"/>
        <stop offset="100%" stop-color="#4e2d13"/>
      </linearGradient>
      <linearGradient id="gPaper" x1="15%" y1="10%" x2="85%" y2="95%">
        <stop offset="0%" stop-color="#ebd0a4"/>
        <stop offset="55%" stop-color="#c99c63"/>
        <stop offset="100%" stop-color="#8c6334"/>
      </linearGradient>
      <linearGradient id="gLeaf" x1="20%" y1="10%" x2="85%" y2="95%">
        <stop offset="0%" stop-color="#88d468"/>
        <stop offset="50%" stop-color="#3c8a38"/>
        <stop offset="100%" stop-color="#1d4d20"/>
      </linearGradient>
      <radialGradient id="gSkinWarm" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#ffe4cb"/>
        <stop offset="65%" stop-color="#f0be96"/>
        <stop offset="100%" stop-color="#cc8d64"/>
      </radialGradient>
      <radialGradient id="gSkinMed" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#e5b085"/>
        <stop offset="65%" stop-color="#c48658"/>
        <stop offset="100%" stop-color="#915a34"/>
      </radialGradient>
      <radialGradient id="gContact" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#0d0804" stop-opacity="0.62"/>
        <stop offset="68%" stop-color="#0d0804" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="#0d0804" stop-opacity="0"/>
      </radialGradient>
    </defs>`;
  }

  function objectSvg(id) {
    const sh = `<ellipse cx="0" cy="22" rx="30" ry="9" fill="url(#gContact)"/>`;
    switch (id) {
      // === BOULANGERIE ===
      case "croissant":
        return `${sh}<g filter="url(#objShadow)">
          <path d="M-32,12 C-34,-8 -16,-22 0,-22 C16,-22 34,-8 32,12 C28,20 18,18 12,10 C6,4 -6,4 -12,10 C-18,18 -28,20 -32,12 Z" fill="url(#gPastry)" stroke="#5c2c0a" stroke-width="2.2"/>
          <path d="M-16,-15 C-12,-4 -12,4 -14,10 M0,-21 C0,-8 0,2 0,7 M16,-15 C12,-4 12,4 14,10" stroke="#7a3b0e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="M-21,-7 C-10,-17 10,-17 21,-7" stroke="#fff0c2" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.72"/>
        </g>`;
      case "baguette":
        return `<ellipse cx="0" cy="18" rx="44" ry="8" fill="url(#gContact)"/><g filter="url(#objShadow)" transform="rotate(-10)">
          <rect x="-46" y="-11" width="92" height="22" rx="11" fill="url(#gPastry)" stroke="#5c2c0a" stroke-width="2.2"/>
          <path d="M-30,-9 L-20,6 M-10,-10 L0,6 M10,-10 L20,6 M28,-9 L35,4" stroke="#7a3b0e" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M-36,-6 L36,-6" stroke="#fff3c8" stroke-width="2.8" stroke-linecap="round" opacity="0.65"/>
        </g>`;
      case "painchoc":
        return `${sh}<g filter="url(#objShadow)">
          <rect x="-28" y="-16" width="56" height="34" rx="9" fill="url(#gPastry)" stroke="#5c2c0a" stroke-width="2.2"/>
          <path d="M-28,-3 C-10,-7 10,-7 28,-3" stroke="#fff0c2" stroke-width="2.6" fill="none" opacity="0.68"/>
          <ellipse cx="-12" cy="10" rx="6" ry="3.6" fill="url(#gChoc)"/>
          <ellipse cx="12" cy="10" rx="6" ry="3.6" fill="url(#gChoc)"/>
          <path d="M-18,-13 L18,-13" stroke="#ffecc0" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>
        </g>`;
      case "tarte":
        return `${sh}<g filter="url(#objShadow)">
          <ellipse cx="0" cy="10" rx="30" ry="12" fill="url(#gPastry)" stroke="#5c2c0a" stroke-width="2.2"/>
          <ellipse cx="0" cy="4" rx="25" ry="9" fill="#fff3c4"/>
          <circle cx="-11" cy="2" r="6.5" fill="url(#gRed)" stroke="#6e1017" stroke-width="1.3"/>
          <circle cx="0" cy="-2" r="7" fill="url(#gRed)" stroke="#6e1017" stroke-width="1.3"/>
          <circle cx="11" cy="2" r="6.5" fill="url(#gRed)" stroke="#6e1017" stroke-width="1.3"/>
          <circle cx="-13" cy="0" r="1.8" fill="#ffd8d8" opacity="0.85"/>
          <circle cx="-2" cy="-4" r="2" fill="#ffd8d8" opacity="0.85"/>
          <circle cx="9" cy="0" r="1.8" fill="#ffd8d8" opacity="0.85"/>
          <path d="M-3,-8 L0,-13 L3,-8" fill="url(#gLeaf)"/>
        </g>`;
      case "chocolat":
        return `${sh}<g filter="url(#objShadow)">
          <path d="M18,-6 C29,-6 30,10 18,12" fill="none" stroke="url(#gCeramic)" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M-20,-12 L20,-12 L16,18 C15,22 -15,22 -16,18 Z" fill="url(#gCeramic)" stroke="#6e5e4e" stroke-width="2"/>
          <ellipse cx="0" cy="-12" rx="20" ry="6.5" fill="url(#gChoc)" stroke="#5c3318" stroke-width="1.6"/>
          <path d="M-12,-4 L-10,14" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
          <path d="M-6,-22 Q-10,-30 -4,-36 M6,-22 Q10,-30 4,-36" fill="none" stroke="#fff6e6" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
        </g>`;
      case "eaufroide":
        return `${sh}<g filter="url(#objShadow)">
          <path d="M-9,-30 L9,-30 L9,-20 L16,-8 L16,18 C16,22 -16,22 -16,18 L-16,-8 L-9,-20 Z" fill="url(#gGlass)" stroke="#3d7c99" stroke-width="2"/>
          <rect x="-13" y="-2" width="26" height="14" rx="3" fill="#ffffff" opacity="0.82"/>
          <path d="M-8,5 L8,5" stroke="#3688b8" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="-10" y="-35" width="20" height="7" rx="2.5" fill="url(#gBlue)" stroke="#173e75" stroke-width="1.6"/>
          <path d="M-9,-14 L-9,15" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
        </g>`;
      case "sac":
        return `${sh}<g filter="url(#objShadow)">
          <path d="M-22,-20 L22,-20 L26,20 L-26,20 Z" fill="url(#gPaper)" stroke="#61401c" stroke-width="2.2"/>
          <path d="M-22,-20 L-14,-28 L-6,-20 L2,-28 L10,-20 L18,-28 L22,-20" fill="none" stroke="#61401c" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="0" cy="1" r="8" fill="#ffe6a3" opacity="0.55"/>
          <path d="M-16,-14 L-19,14" stroke="#fff0d4" stroke-width="2.6" stroke-linecap="round" opacity="0.45"/>
        </g>`;
      case "cloche":
        return `${sh}<g filter="url(#objShadow)">
          <ellipse cx="0" cy="16" rx="24" ry="7" fill="#3a281c" stroke="#1c120b" stroke-width="2"/>
          <path d="M-21,14 C-21,-10 21,-10 21,14 Z" fill="url(#gBrass)" stroke="#5c3b0a" stroke-width="2"/>
          <rect x="-4" y="-12" width="8" height="7" rx="2" fill="url(#gBrass)" stroke="#5c3b0a" stroke-width="1.5"/>
          <ellipse cx="0" cy="-13" rx="7" ry="3" fill="#fff0a6" stroke="#5c3b0a" stroke-width="1.5"/>
          <path d="M-12,4 C-10,-4 -4,-7 2,-6" stroke="#ffffff" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.72"/>
        </g>`;

      // === CAFÉ ===
      case "cafe":
        return `${sh}<g filter="url(#objShadow)">
          <ellipse cx="0" cy="16" rx="26" ry="8" fill="url(#gCeramic)" stroke="#75695a" stroke-width="1.8"/>
          <path d="M16,-4 C26,-4 26,9 15,10" fill="none" stroke="url(#gCeramic)" stroke-width="4.8" stroke-linecap="round"/>
          <path d="M-17,-10 L17,-10 L13,12 C12,16 -12,16 -13,12 Z" fill="url(#gCeramic)" stroke="#75695a" stroke-width="1.8"/>
          <ellipse cx="0" cy="-10" rx="17" ry="5.2" fill="url(#gChoc)"/>
          <path d="M-9,-3 L-7,9" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>
          <path d="M-4,-19 Q-7,-26 -2,-31 M5,-19 Q8,-26 3,-31" fill="none" stroke="#fff7eb" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>
        </g>`;
      case "jus":
        return `${sh}<g filter="url(#objShadow)">
          <path d="M-15,-22 L15,-22 L12,19 C11,22 -11,22 -12,19 Z" fill="url(#gGlass)" stroke="#7da7bd" stroke-width="1.8"/>
          <path d="M-13,-12 L13,-12 L10.5,17 C9.5,20 -9.5,20 -10.5,17 Z" fill="url(#gOrange)"/>
          <ellipse cx="0" cy="-12" rx="13" ry="3.8" fill="#ffe17d"/>
          <circle cx="13" cy="-21" r="7.5" fill="url(#gOrange)" stroke="#fff3c4" stroke-width="2"/>
          <path d="M-8,-16 L-6,14" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
        </g>`;
      case "sucre":
        return `${sh}<g filter="url(#objShadow)">
          <rect x="-18" y="-2" width="17" height="17" rx="3" fill="#ffffff" stroke="#b5aa9c" stroke-width="1.8"/>
          <rect x="1" y="1" width="17" height="17" rx="3" fill="#f7f2ea" stroke="#b5aa9c" stroke-width="1.8"/>
          <rect x="-8" y="-17" width="17" height="17" rx="3" fill="#ffffff" stroke="#b5aa9c" stroke-width="1.8"/>
          <path d="M-5,-13 L5,-13" stroke="#d4e6f5" stroke-width="2.2" stroke-linecap="round"/>
        </g>`;
      case "verre":
        return `${sh}<g filter="url(#objShadow)">
          <path d="M-15,-20 L15,-20 L11,18 C10,21 -10,21 -11,18 Z" fill="url(#gGlass)" stroke="#5f9cb8" stroke-width="2"/>
          <ellipse cx="0" cy="-8" rx="13.5" ry="4" fill="#d9f4ff" opacity="0.82"/>
          <path d="M-8,-14 L-6,14" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.78"/>
        </g>`;
      case "cuillere":
        return `<ellipse cx="0" cy="14" rx="28" ry="6" fill="url(#gContact)"/><g filter="url(#objShadow)" transform="rotate(-14)">
          <rect x="-8" y="-3" width="38" height="6" rx="3" fill="url(#gSilver)" stroke="#5b6675" stroke-width="1.6"/>
          <ellipse cx="-18" cy="0" rx="14" ry="8" fill="url(#gSilver)" stroke="#5b6675" stroke-width="1.6"/>
          <ellipse cx="-20" cy="-2" rx="7" ry="3" fill="#ffffff" opacity="0.78"/>
        </g>`;
      case "euros":
        return `${sh}<g filter="url(#objShadow)">
          <circle cx="-11" cy="5" r="16" fill="url(#gSilver)" stroke="#616c7a" stroke-width="2"/>
          <circle cx="-11" cy="5" r="10.5" fill="url(#gBrass)"/>
          <text x="-11" y="10" text-anchor="middle" font-size="13" font-weight="900" fill="#543308">€</text>
          <circle cx="12" cy="-2" r="16" fill="url(#gSilver)" stroke="#616c7a" stroke-width="2"/>
          <circle cx="12" cy="-2" r="10.5" fill="url(#gBrass)"/>
          <text x="12" y="3" text-anchor="middle" font-size="13" font-weight="900" fill="#543308">2€</text>
        </g>`;
      case "table":
        return `<g filter="url(#objShadow)">
          <rect x="-26" y="-14" width="52" height="28" rx="14" fill="rgba(255,244,218,0.92)" stroke="#c7953b" stroke-width="2.4"/>
          <text x="0" y="5" text-anchor="middle" font-size="13" font-weight="800" fill="#4f3314">TABLE</text>
        </g>`;
      case "chaise":
        return `${sh}<g filter="url(#objShadow)">
          <path d="M-16,-24 C-16,-34 16,-34 16,-24 L14,4 L-14,4 Z" fill="url(#gWood)" stroke="#381d0a" stroke-width="2.2"/>
          <rect x="-19" y="2" width="38" height="8" rx="4" fill="#6b2528" stroke="#381214" stroke-width="2"/>
          <path d="M-14,10 L-17,28 M14,10 L17,28" stroke="#2c1608" stroke-width="4" stroke-linecap="round"/>
        </g>`;

      // === PARC ===
      case "chien":
        return `${sh}<g filter="url(#objShadow)">
          <ellipse cx="4" cy="6" rx="22" ry="13" fill="#d99a5b" stroke="#613917" stroke-width="2.2"/>
          <path d="M23,2 C32,-6 35,-16 29,-19" fill="none" stroke="#c98544" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="-16" cy="-8" r="14" fill="#e6ab6e" stroke="#613917" stroke-width="2.2"/>
          <ellipse cx="-26" cy="-4" rx="5.5" ry="11" fill="#8f5324" stroke="#4d280e" stroke-width="1.8"/>
          <circle cx="-20" cy="-11" r="2.5" fill="#1e1410"/>
          <circle cx="-28" cy="-7" r="3.4" fill="#211612"/>
          <path d="M-23,-2 Q-19,2 -15,-1" fill="none" stroke="#613917" stroke-width="2" stroke-linecap="round"/>
          <path d="M-8,15 L-8,26 M12,15 L12,26" stroke="#8f5324" stroke-width="5.5" stroke-linecap="round"/>
          <rect x="-24" y="2" width="18" height="5" rx="2.5" fill="url(#gRed)"/>
        </g>`;
      case "ballrouge":
        return `${sh}<g filter="url(#objShadow)">
          <circle cx="0" cy="0" r="21" fill="url(#gRed)" stroke="#5c0d12" stroke-width="2.2"/>
          <path d="M-14,-13 C-4,-6 6,-6 15,-12" fill="none" stroke="#ffd2cf" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
          <ellipse cx="-7" cy="-8" rx="6" ry="3.5" transform="rotate(-28 -7 -8)" fill="#ffffff" opacity="0.58"/>
        </g>`;
      case "ballbleue":
        return `${sh}<g filter="url(#objShadow)">
          <circle cx="0" cy="0" r="21" fill="url(#gBlue)" stroke="#102b54" stroke-width="2.2"/>
          <path d="M-14,-13 C-4,-6 6,-6 15,-12" fill="none" stroke="#c8e7ff" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
          <ellipse cx="-7" cy="-8" rx="6" ry="3.5" transform="rotate(-28 -7 -8)" fill="#ffffff" opacity="0.58"/>
        </g>`;
      case "skate":
        return `<ellipse cx="0" cy="20" rx="38" ry="8" fill="url(#gContact)"/><g filter="url(#objShadow)">
          <rect x="-36" y="-5" width="72" height="12" rx="6" fill="url(#gWood)" stroke="#3d220e" stroke-width="2.2"/>
          <path d="M-24,-1 L24,-1" stroke="#f5b942" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="-20" cy="12" r="6.5" fill="url(#gRed)" stroke="#3d1012" stroke-width="1.8"/>
          <circle cx="20" cy="12" r="6.5" fill="url(#gRed)" stroke="#3d1012" stroke-width="1.8"/>
          <circle cx="-20" cy="12" r="2.2" fill="#ffe6a3"/>
          <circle cx="20" cy="12" r="2.2" fill="#ffe6a3"/>
        </g>`;
      case "velo":
        return `<ellipse cx="0" cy="24" rx="40" ry="8" fill="url(#gContact)"/><g filter="url(#objShadow)">
          <circle cx="-23" cy="11" r="15" fill="none" stroke="#242c36" stroke-width="4"/>
          <circle cx="23" cy="11" r="15" fill="none" stroke="#242c36" stroke-width="4"/>
          <circle cx="-23" cy="11" r="3" fill="url(#gBrass)"/>
          <circle cx="23" cy="11" r="3" fill="url(#gBrass)"/>
          <path d="M-23,11 L-4,-8 L14,-8 L23,11 M-4,-8 L0,11 L-23,11 M14,-8 L18,-18 L24,-18" fill="none" stroke="url(#gBlue)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M-11,-11 L2,-11" stroke="#472814" stroke-width="4.5" stroke-linecap="round"/>
        </g>`;
      case "banc":
        return `<g filter="url(#objShadow)">
          <rect x="-32" y="-14" width="64" height="10" rx="3" fill="url(#gWood)" stroke="#3d220e" stroke-width="2"/>
          <rect x="-34" y="0" width="68" height="10" rx="3" fill="url(#gWood)" stroke="#3d220e" stroke-width="2"/>
          <path d="M-24,-14 L-24,22 M24,-14 L24,22" stroke="#182e22" stroke-width="4.5" stroke-linecap="round"/>
        </g>`;
      case "fontaine":
        return `<g filter="url(#objShadow)">
          <ellipse cx="0" cy="8" rx="30" ry="11" fill="#82d2f0" stroke="#e8e2d5" stroke-width="3"/>
          <path d="M0,-22 C-12,-14 -14,-2 -18,6 M0,-22 C12,-14 14,-2 18,6 M0,-22 L0,4" fill="none" stroke="#e0f7ff" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="-10" cy="-6" r="2.2" fill="#ffffff"/>
          <circle cx="10" cy="-6" r="2.2" fill="#ffffff"/>
        </g>`;
      case "arbre":
        return `<g filter="url(#objShadow)">
          <circle cx="0" cy="-4" r="24" fill="url(#gLeaf)" stroke="#1b421e" stroke-width="2.2"/>
          <circle cx="-15" cy="5" r="15" fill="url(#gLeaf)" stroke="#1b421e" stroke-width="2"/>
          <circle cx="15" cy="5" r="15" fill="url(#gLeaf)" stroke="#1b421e" stroke-width="2"/>
          <ellipse cx="-6" cy="-12" rx="9" ry="5" fill="#b4f08e" opacity="0.55"/>
        </g>`;

      // === BOUTIQUE ===
      case "chat":
        return `${sh}<g filter="url(#objShadow)">
          <ellipse cx="5" cy="8" rx="22" ry="13" fill="#2e313d" stroke="#14161e" stroke-width="2.2"/>
          <path d="M25,10 C35,8 38,-4 30,-10" fill="none" stroke="#2e313d" stroke-width="5" stroke-linecap="round"/>
          <circle cx="-15" cy="-4" r="13.5" fill="#3a3e4d" stroke="#14161e" stroke-width="2.2"/>
          <polygon points="-26,-12 -22,-25 -13,-15" fill="#3a3e4d" stroke="#14161e" stroke-width="1.8"/>
          <polygon points="-11,-15 -4,-25 -2,-11" fill="#3a3e4d" stroke="#14161e" stroke-width="1.8"/>
          <ellipse cx="-19" cy="-5" rx="2.6" ry="3.2" fill="#ffd859"/>
          <ellipse cx="-10" cy="-5" rx="2.6" ry="3.2" fill="#ffd859"/>
          <circle cx="-15" cy="-1" r="1.8" fill="#f59ca8"/>
          <path d="M-24,-1 L-32,-3 M-24,2 L-32,4 M-6,-1 L2,-3 M-6,2 L2,4" stroke="#cfd6e3" stroke-width="1.4" stroke-linecap="round"/>
        </g>`;
      case "livre":
        return `${sh}<g filter="url(#objShadow)">
          <rect x="-24" y="-14" width="48" height="32" rx="4" fill="url(#gRed)" stroke="#4f0d12" stroke-width="2.2"/>
          <rect x="-20" y="-10" width="40" height="24" rx="2" fill="none" stroke="#f5c962" stroke-width="1.8"/>
          <path d="M-16,-14 L-16,18" stroke="#5e0d12" stroke-width="3"/>
          <rect x="-21" y="13" width="42" height="5" rx="2" fill="#fff3d6"/>
        </g>`;
      case "lunettes":
        return `${sh}<g filter="url(#objShadow)">
          <circle cx="-16" cy="2" r="13" fill="rgba(180,230,255,0.45)" stroke="url(#gBrass)" stroke-width="3.8"/>
          <circle cx="16" cy="2" r="13" fill="rgba(180,230,255,0.45)" stroke="url(#gBrass)" stroke-width="3.8"/>
          <path d="M-3,1 Q0,-4 3,1 M-29,0 L-35,-7 M29,0 L35,-7" fill="none" stroke="url(#gBrass)" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M-21,-3 L-14,-6 M11,-3 L18,-6" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
        </g>`;
      case "lanterne":
        return `${sh}<g filter="url(#objShadow)">
          <circle cx="0" cy="0" r="26" fill="rgba(255,214,102,0.32)"/>
          <polygon points="-13,-14 13,-14 10,16 -10,16" fill="#fff0a8" stroke="#543814" stroke-width="2.4"/>
          <polygon points="-17,-14 17,-14 10,-22 -10,-22" fill="url(#gBrass)" stroke="#472d0b" stroke-width="2"/>
          <rect x="-13" y="16" width="26" height="5" rx="2" fill="url(#gBrass)" stroke="#472d0b" stroke-width="1.8"/>
          <path d="M0,-22 L0,-28" stroke="#e3b144" stroke-width="3" stroke-linecap="round"/>
        </g>`;
      case "fleurs":
        return `${sh}<g filter="url(#objShadow)">
          <path d="M-12,0 L12,0 L9,20 C8,23 -8,23 -9,20 Z" fill="url(#gBlue)" stroke="#163b6e" stroke-width="2"/>
          <path d="M-6,0 L-12,-14 M0,0 L0,-18 M6,0 L12,-14" stroke="url(#gLeaf)" stroke-width="3" stroke-linecap="round"/>
          <circle cx="-13" cy="-16" r="7.5" fill="url(#gRed)"/>
          <circle cx="0" cy="-21" r="8" fill="#ffd859" stroke="#c98512" stroke-width="1.5"/>
          <circle cx="13" cy="-16" r="7.5" fill="#e67ac4" stroke="#8c2e70" stroke-width="1.5"/>
          <circle cx="-13" cy="-16" r="2.6" fill="#ffe88a"/>
          <circle cx="0" cy="-21" r="2.8" fill="#d46818"/>
          <circle cx="13" cy="-16" r="2.6" fill="#ffe88a"/>
        </g>`;
      case "cle":
        return `<ellipse cx="0" cy="14" rx="26" ry="6" fill="url(#gContact)"/><g filter="url(#objShadow)" transform="rotate(-12)">
          <circle cx="-15" cy="0" r="11" fill="none" stroke="url(#gBrass)" stroke-width="5"/>
          <path d="M-4,0 L28,0 M18,0 L18,9 M25,0 L25,7" stroke="url(#gBrass)" stroke-width="4.5" stroke-linecap="round"/>
        </g>`;
      case "parapluie":
        return `${sh}<g filter="url(#objShadow)" transform="rotate(14)">
          <path d="M-24,-14 C-18,-34 18,-34 24,-14 Z" fill="url(#gBlue)" stroke="#122e57" stroke-width="2.2"/>
          <path d="M0,-32 L0,22 C0,28 -8,28 -8,22" fill="none" stroke="url(#gWood)" stroke-width="4" stroke-linecap="round"/>
          <path d="M-12,-23 C-4,-28 4,-28 12,-23" fill="none" stroke="#b8e2ff" stroke-width="2.5" opacity="0.65"/>
        </g>`;
      case "boite":
        return `${sh}<g filter="url(#objShadow)">
          <rect x="-24" y="-10" width="48" height="28" rx="4" fill="url(#gWood)" stroke="#3d220e" stroke-width="2.2"/>
          <rect x="-26" y="-18" width="52" height="10" rx="3" fill="url(#gWood)" stroke="#3d220e" stroke-width="2.2"/>
          <rect x="-5" y="-11" width="10" height="9" rx="2" fill="url(#gBrass)" stroke="#472d0b" stroke-width="1.5"/>
          <path d="M-22,-15 L22,-15" stroke="#ffe0a8" stroke-width="2" opacity="0.6"/>
        </g>`;
      default:
        return `${sh}<circle cx="0" cy="0" r="18" fill="url(#gBrass)"/>`;
    }
  }

  // Expressive Storybook NPCs with hair highlights, clothing folds, rim light, gaze, pointing arm, and 4-state lip-sync!
  function npcSvg(id) {
    const cfg = {
      colette: {
        skin: "url(#gSkinWarm)", hair: "#5a321e", hairHi: "#8f5434",
        outfit: "#3f6285", outfitDark: "#253e59", apron: "#faf3e6",
        scarf: "#d64545", hat: "baker"
      },
      mehdi: {
        skin: "url(#gSkinMed)", hair: "#1e1a24", hairHi: "#443d52",
        outfit: "#f7f3eb", outfitDark: "#d6cfc2", apron: "#242836",
        scarf: "#8f1d24", hat: "none"
      },
      leo: {
        skin: "url(#gSkinWarm)", hair: "#c26c2a", hairHi: "#eda153",
        outfit: "#2d7d6f", outfitDark: "#1c5249", apron: null,
        scarf: "#f2b749", hat: "beanie"
      },
      solange: {
        skin: "url(#gSkinWarm)", hair: "#dfe3ec", hairHi: "#ffffff",
        outfit: "#6e3b6e", outfitDark: "#452145", apron: null,
        scarf: "#e0a938", hat: "glasses"
      }
    }[id] || {
      skin: "url(#gSkinWarm)", hair: "#4a2c1a", hairHi: "#7a4b2e",
      outfit: "#3f6285", outfitDark: "#253e59", apron: null, scarf: "#d64545", hat: "none"
    };

    const hatSvg = cfg.hat === "baker"
      ? `<path d="M-28,-128 C-34,-154 -14,-166 0,-160 C14,-166 34,-154 28,-128 Z" fill="#fffaf0" stroke="#c9bfb0" stroke-width="2.2"/>
         <rect x="-26" y="-133" width="52" height="10" rx="4" fill="#f0e8da" stroke="#c9bfb0" stroke-width="1.6"/>`
      : cfg.hat === "beanie"
      ? `<path d="M-30,-118 C-30,-148 30,-148 30,-118 Z" fill="#c93b3b" stroke="#6e1a1a" stroke-width="2.2"/>
         <rect x="-32" y="-122" width="64" height="10" rx="5" fill="#a82828" stroke="#6e1a1a" stroke-width="1.8"/>`
      : "";

    const glassesSvg = cfg.hat === "glasses"
      ? `<circle cx="-11" cy="-98" r="9.5" fill="rgba(220,245,255,0.28)" stroke="#e0a938" stroke-width="2.6"/>
         <circle cx="11" cy="-98" r="9.5" fill="rgba(220,245,255,0.28)" stroke="#e0a938" stroke-width="2.6"/>
         <path d="M-1.5,-98 L1.5,-98" stroke="#e0a938" stroke-width="2.6"/>`
      : "";

    const apronSvg = cfg.apron
      ? `<path d="M-26,-52 L26,-52 L32,8 L-32,8 Z" fill="${cfg.apron}" stroke="rgba(40,30,20,0.22)" stroke-width="1.8"/>
         <path d="M-28,-38 L28,-38" stroke="rgba(40,30,20,0.16)" stroke-width="2"/>`
      : "";

    return `<g class="npc-root" filter="url(#npcShadow)">
      <!-- Grounded soft shadow -->
      <ellipse cx="0" cy="14" rx="48" ry="12" fill="url(#gContact)"/>

      <g class="npc-breathe">
        <!-- Back Hair -->
        <ellipse cx="0" cy="-102" rx="35" ry="34" fill="${cfg.hair}"/>

        <!-- Torso / Coat with warm rim light -->
        <path d="M-38,-56 C-36,-72 36,-72 38,-56 L46,10 C32,16 -32,16 -46,10 Z" fill="${cfg.outfit}" stroke="${cfg.outfitDark}" stroke-width="2.5"/>
        <path d="M-32,-54 C-28,-22 -24,-2 -28,10" stroke="rgba(255,235,195,0.28)" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${apronSvg}

        <!-- Scarf / Collar -->
        <path d="M-24,-65 Q0,-50 24,-65 Q18,-48 0,-46 Q-18,-48 -24,-65 Z" fill="${cfg.scarf}" stroke="rgba(0,0,0,0.22)" stroke-width="1.8"/>
        <path d="M6,-52 L14,-24 L2,-20 L-2,-50 Z" fill="${cfg.scarf}" opacity="0.92"/>

        <!-- Neck -->
        <rect x="-10" y="-76" width="20" height="18" rx="8" fill="${cfg.skin}"/>

        <!-- Articulated Pointing Right Arm -->
        <g class="npc-arm" id="npc-arm" transform="translate(30, -48)">
          <path d="M0,0 Q18,12 30,22" fill="none" stroke="${cfg.outfit}" stroke-width="17" stroke-linecap="round"/>
          <path d="M0,0 Q18,12 30,22" fill="none" stroke="rgba(255,230,190,0.25)" stroke-width="4" stroke-linecap="round"/>
          <circle cx="34" cy="25" r="9.5" fill="${cfg.skin}" stroke="rgba(90,50,25,0.25)" stroke-width="1.5"/>
          <path d="M38,24 L50,20" stroke="${cfg.skin}" stroke-width="5.5" stroke-linecap="round"/>
        </g>

        <!-- Head -->
        <g class="npc-head">
          <ellipse cx="0" cy="-98" rx="30" ry="32" fill="${cfg.skin}" stroke="rgba(120,70,40,0.28)" stroke-width="2"/>
          <!-- Warm cheek blush -->
          <ellipse cx="-16" cy="-89" rx="6.5" ry="3.8" fill="#eb7a7a" opacity="0.32"/>
          <ellipse cx="16" cy="-89" rx="6.5" ry="3.8" fill="#eb7a7a" opacity="0.32"/>

          <!-- Front Hair + Highlights -->
          <path d="M-31,-104 C-30,-132 30,-132 31,-104 C20,-116 4,-118 -8,-115 C-18,-113 -24,-108 -31,-104 Z" fill="${cfg.hair}"/>
          <path d="M-18,-120 C-4,-128 12,-126 20,-118" fill="none" stroke="${cfg.hairHi}" stroke-width="3.2" stroke-linecap="round" opacity="0.65"/>
          ${hatSvg}

          <!-- Expressive Brows -->
          <path d="M-18,-109 Q-11,-113 -5,-109" fill="none" stroke="${cfg.hair}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M5,-109 Q11,-113 18,-109" fill="none" stroke="${cfg.hair}" stroke-width="2.6" stroke-linecap="round"/>

          <!-- Blinking Eyes with Gaze Pupils -->
          <g class="npc-eyes">
            <ellipse cx="-11" cy="-98" rx="5.2" ry="5.6" fill="#ffffff"/>
            <ellipse cx="11" cy="-98" rx="5.2" ry="5.6" fill="#ffffff"/>
            <g id="npc-pupils">
              <circle cx="-10" cy="-98" r="3.1" fill="#221915"/>
              <circle cx="12" cy="-98" r="3.1" fill="#221915"/>
              <circle cx="-11.5" cy="-99.8" r="1.2" fill="#ffffff"/>
              <circle cx="10.5" cy="-99.8" r="1.2" fill="#ffffff"/>
            </g>
          </g>
          ${glassesSvg}

          <!-- Nose -->
          <path d="M0,-95 Q3,-90 0,-87" fill="none" stroke="rgba(120,70,40,0.48)" stroke-width="2" stroke-linecap="round"/>

          <!-- 4-State Audio-Synced Mouth -->
          <g id="npc-mouth" transform="translate(0, -79)">
            <path id="npc-mouth-path" d="M-9,0 Q0,7 9,0" fill="none" stroke="#6b2e26" stroke-width="2.8" stroke-linecap="round"/>
            <ellipse id="npc-mouth-open" cx="0" cy="1" rx="7" ry="1" fill="#78282b" opacity="0"/>
          </g>
        </g>

        <!-- Reaction Sparkles / Question Badge -->
        <g id="npc-react-badge" transform="translate(36, -138)" opacity="0">
          <circle cx="0" cy="0" r="18" fill="rgba(255,232,148,0.95)" stroke="#d48c1c" stroke-width="2.4"/>
          <text id="npc-react-txt" x="0" y="6" text-anchor="middle" font-size="18" font-weight="900" fill="#4a2808">✨</text>
        </g>
      </g>
    </g>`;
  }

  return { defsSvg, objectSvg, npcSvg };
})();
