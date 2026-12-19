// Rue des Lanternes — French Articulation Coach
// Sound detection, transparent pronunciation grading, and side-view mouth/tongue diagrams.
window.ACCENT_COACH = (function () {
  "use strict";

  const VOWELS = "aeiouyàâäéèêëîïôöùûüœæ";
  function stripDia(s) {
    return (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
  }
  function cleanToken(s) {
    return (s || "")
      .toLowerCase()
      .replace(/[’‘ʼ´\u0060]/g, "'")
      .replace(/œ/g, "oe").replace(/æ/g, "ae")
      .replace(/[^a-zàâäéèêëîïôöùûüç'\-\s]/gi, " ")
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function words(phrase) {
    return cleanToken(phrase).split(" ").filter(Boolean);
  }
  function normWord(w) {
    return stripDia(cleanToken(w)).replace(/'/g, "");
  }

  function levenshtein(a, b) {
    a = a || ""; b = b || "";
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      prev = cur;
    }
    return prev[b.length];
  }
  function similarity(a, b) {
    const m = Math.max(a.length, b.length);
    return m ? 1 - levenshtein(a, b) / m : 1;
  }

  function phoneticKey(word) {
    let w = stripDia(cleanToken(word)).replace(/'/g, "");
    if (!w) return "";
    w = w
      .replace(/eaux?\b/g, "o").replace(/au/g, "o")
      .replace(/ou/g, "U").replace(/u/g, "y")
      .replace(/U/g, "u")
      .replace(/(ain|aim|ein|eim|in|im|yn|ym|un|um)/g, "E")
      .replace(/(an|am|en|em)/g, "A")
      .replace(/(on|om)/g, "O")
      .replace(/(oi|oy)/g, "wa")
      .replace(/(ai|ei|ez\b|et\b)/g, "e")
      .replace(/(eu|oeu)/g, "2")
      .replace(/ph/g, "f").replace(/qu/g, "k").replace(/ch/g, "S")
      .replace(/gn/g, "N")
      .replace(/c(?=[eiy])/g, "s").replace(/ç/g, "s").replace(/c/g, "k")
      .replace(/g(?=[eiy])/g, "Z").replace(/j/g, "Z")
      .replace(/h/g, "");
    let changed = true;
    while (changed && w.length > 1) {
      changed = false;
      const last = w[w.length - 1];
      if ("stdxzepg".includes(last) && w.length > 2) { w = w.slice(0, -1); changed = true; }
      else if (last === "e" && w.length === 2) { w = w.slice(0, -1); changed = true; }
    }
    w = w.replace(/(.)\1+/g, "$1");
    return w;
  }

  const isVowel = (c) => !!c && VOWELS.includes(c);

  function nasalAt(w, i) {
    const rest = w.slice(i);
    const cands = [
      ["oin", "in"], ["ain", "in"], ["aim", "in"], ["ein", "in"], ["eim", "in"],
      ["ien", "in"],
      ["an", "an"], ["am", "an"], ["en", "an"], ["em", "an"],
      ["on", "on"], ["om", "on"],
      ["in", "in"], ["im", "in"], ["yn", "in"], ["ym", "in"], ["un", "in"], ["um", "in"]
    ];
    for (const [sp, type] of cands) {
      if (!rest.startsWith(sp)) continue;
      const after = w[i + sp.length];
      if (sp === "ien") {
        if (after === undefined || (!isVowel(after) && after !== "n")) return { type, len: 3, span: "ien" };
        continue;
      }
      if (sp === "oin") { if (after === "n" || after === "m" || isVowel(after)) continue; return { type, len: 3, span: sp }; }
      if (after === "n" || after === "m") continue;
      if (isVowel(after)) continue;
      if ((sp === "en" || sp === "em") && i > 0 && w[i - 1] === "i") continue;
      return { type, len: sp.length, span: sp };
    }
    return null;
  }

  function soundsInWord(word, nextWord) {
    const raw = cleanToken(word);
    const w = stripDia(raw);
    const out = [];
    const add = (id, span) => { if (!out.some(s => s.id === id)) out.push({ id, span }); };
    const nasalMask = new Array(w.length).fill(false);

    for (let i = 0; i < w.length; i++) {
      const n = nasalAt(w, i);
      if (n) {
        for (let k = i; k < i + n.len; k++) nasalMask[k] = true;
        add("nasal_" + n.type, n.span);
        i += n.len - 1;
      }
    }
    if (/r/.test(w)) add("r", "r");

    for (let i = 0; i < w.length; i++) {
      if (nasalMask[i]) continue;
      if (w[i] === "u") {
        const prev = w[i - 1], prev2 = w[i - 2];
        if (prev === "o") continue;           // ou
        if (prev === "a") continue;           // au / eau
        if (prev === "e") continue;           // eu / oeu
        if ((prev === "q" || prev === "g") && isVowel(w[i + 1])) continue;
        add("u", "u");
      }
    }
    if (/ou/.test(w) && !/oeu/.test(w)) add("ou", "ou");

    if (/é/.test(raw) || (/(er|ez)$/.test(w) && w.length > 3) || /^et$/.test(w)) add("e_closed", "é");
    if (/[èê]/.test(raw) || (/ai/.test(w) && !/ain|aim/.test(w))) add("e_open", "è");
    if (/eu|œu/.test(raw)) add("eu", "eu");

    const m = w.match(/[stdxpzg]+$/);
    if (m && w.length > 2) {
      const before = w[w.length - m[0].length - 1];
      const keepPronounced = { sac: 1, avec: 1, bec: 1, parc: 1, chef: 1, neuf: 1 };
      if (!(w in keepPronounced) && (isVowel(before) || nasalMask[w.length - m[0].length - 1] || "nr".includes(before))) {
        add("silent", m[0]);
      }
    }

    if (nextWord) {
      const nwRaw = cleanToken(nextWord);
      const nw = stripDia(nwRaw).replace(/^[ldsnmtjc]'/, "");
      const startsVowel = isVowel(nw[0]) || nw[0] === "h";
      if (startsVowel) {
        const linkWords = /^(les|des|mes|tes|ses|ces|nos|vos|nous|vous|ils|elles|un|deux|trois|est|c'est|tres|plus|dans|en|on|sans|sous|chez|aux)$/;
        if (linkWords.test(raw)) add("liaison", "liaison");
      }
    }
    return out;
  }

  function analyzePhrase(phrase) {
    const ws = words(phrase);
    return ws.map((w, i) => ({ word: w, sounds: soundsInWord(w, ws[i + 1]), next: ws[i + 1] || null }));
  }

  const PRIORITY = ["r", "nasal_an", "nasal_on", "nasal_in", "u", "liaison", "eu", "e_closed", "e_open", "silent", "ou"];

  const SOUNDS = {
    r: {
      badge: "R français (ʁ)", short: "R",
      title: { fr: "Le R français vient du fond de la gorge", en: "French R comes from the back of the throat" },
      tongue: { fr: "Garde la pointe de la langue en bas, derrière les dents du bas. Monte doucement le DOS de la langue vers le voile du palais (la luette).",
                en: "Keep the tip of your tongue down, behind your bottom front teeth. Gently raise the BACK of your tongue toward the soft back roof of your mouth (the uvula)." },
      lips: { fr: "Lèvres détendues, presque neutres.", en: "Lips relaxed, almost neutral." },
      air: { fr: "Souffle doucement comme un léger ronronnement. Ne roule PAS la pointe (comme en espagnol) et ne la recourbe pas (comme en anglais).",
             en: "Breathe out softly, like a light purr or gargle, or like fogging up a mirror. Do NOT roll the tip (like Spanish) and do not curl it back (like English)." },
      examples: ["croissant", "bonjour", "merci", "rouge", "d'orange"]
    },
    nasal_an: {
      badge: "Voyelle nasale AN / EN (ɑ̃)", short: "AN",
      title: { fr: "AN / EN : bouche ouverte, air par le nez", en: "AN / EN: open jaw, air through the nose" },
      tongue: { fr: "Langue basse et détendue. Ne touche PAS le palais avec la pointe pour faire un « n » ou un « m » à la fin !",
                en: "Keep your tongue low and relaxed. Do NOT let the tip touch the roof of your mouth to make an English 'n' or 'm' at the end!" },
      lips: { fr: "Mâchoire ouverte, lèvres détendues.", en: "Jaw open, lips relaxed." },
      air: { fr: "Baisse le voile du palais : l'air vibre par le nez ET par la bouche en même temps.",
             en: "Drop your soft palate so air vibrates through BOTH your nose and mouth at the same time." },
      examples: ["croissant", "lanterne", "orange", "banc", "enfant"]
    },
    nasal_on: {
      badge: "Voyelle nasale ON (ɔ̃)", short: "ON",
      title: { fr: "ON : lèvres arrondies, air par le nez", en: "ON: rounded lips, air through the nose" },
      tongue: { fr: "Langue en arrière, basse et détendue. Pas de « n » avec la pointe de la langue.",
                en: "Tongue pulled back, low and relaxed. No 'n' with the tip of the tongue." },
      lips: { fr: "Arrondis bien les lèvres, comme un petit « o ».", en: "Round your lips well, like a small 'o'." },
      air: { fr: "L'air passe par le nez et la bouche en même temps.", en: "Air flows through your nose and mouth at the same time." },
      examples: ["bonjour", "bon", "maison", "ballon"]
    },
    nasal_in: {
      badge: "Voyelle nasale IN / AIN / UN (ɛ̃)", short: "IN",
      title: { fr: "IN / AIN / UN : léger sourire, air par le nez", en: "IN / AIN / UN: slight smile, air through the nose" },
      tongue: { fr: "Langue vers l'avant, détendue. La pointe ne touche pas le palais.",
                en: "Tongue forward and relaxed. The tip does not touch the roof." },
      lips: { fr: "Lèvres légèrement écartées, comme un petit sourire.", en: "Lips slightly spread, like a small smile." },
      air: { fr: "L'air vibre par le nez et la bouche. Pas de « n » final.", en: "Air vibrates through nose and mouth. No final 'n'." },
      examples: ["pain", "chien", "un", "vin", "jardin"]
    },
    u: {
      badge: "U français (y) ≠ OU", short: "U",
      title: { fr: "Le U français : langue du « i », lèvres du « ou »", en: "French U: tongue like 'ee', lips like 'oo'" },
      tongue: { fr: "Dis « iii » avec la langue en avant, derrière les dents du bas. GARDE la langue là !",
                en: "Say 'eee' with your tongue forward, behind your bottom teeth. FREEZE your tongue there!" },
      lips: { fr: "Puis, sans bouger la langue, arrondis fort les lèvres comme pour siffler ou boire avec une petite paille.",
              en: "Then, without moving your tongue, pucker your lips tightly as if whistling or sipping through a tiny straw." },
      air: { fr: "Si ça sonne comme « ou », la langue a reculé : ramène-la en avant.",
             en: "If it sounds like 'oo' (ou), your lips are right but your tongue slid back: bring it forward again." },
      examples: ["tu", "jus", "sucre", "lunettes", "du"]
    },
    ou: {
      badge: "OU (u)", short: "OU",
      title: { fr: "OU : lèvres arrondies, langue en arrière", en: "OU: rounded lips, tongue pulled back" },
      tongue: { fr: "Langue tirée vers l'arrière (contrairement au U français).", en: "Tongue pulled back (unlike the French U)." },
      lips: { fr: "Lèvres arrondies en petit cercle.", en: "Lips rounded into a small circle." },
      air: { fr: "Son comme « ou » dans « vous ».", en: "Sounds like 'oo' in 'food'." },
      examples: ["vous", "rouge", "pour", "bonjour"]
    },
    silent: {
      badge: "Lettres finales muettes", short: "Muet",
      title: { fr: "On s'arrête sur la voyelle", en: "Stop cleanly on the vowel" },
      tongue: { fr: "Ne place pas la langue pour prononcer la consonne finale grisée.", en: "Don't move your tongue to pronounce the dimmed final consonant." },
      lips: { fr: "Termine sur la voyelle, bouche détendue.", en: "Finish on the vowel with a relaxed mouth." },
      air: { fr: "Pas de petit souffle à la fin (pas de « t », « s », « d »), sauf liaison avec une voyelle.",
             en: "No little puff of air at the end (no 't', 's', 'd'), unless it links into a following vowel." },
      examples: ["croissant", "chocolat", "chaud", "s'il vous plaît", "euros"]
    },
    liaison: {
      badge: "Liaison (enchaînement)", short: "Liaison",
      title: { fr: "Relie les deux mots comme un seul", en: "Link the two words as one" },
      tongue: { fr: "La consonne cachée glisse sur la voyelle suivante.", en: "The hidden consonant glides right onto the start of the next vowel." },
      lips: { fr: "Pas de pause entre les deux mots.", en: "No pause between the two words." },
      air: { fr: "Enchaîne sans couper : « deu-z‿euros », « lé-z‿objets », « c'è-t‿ici ».",
             en: "Flow straight through as one word: 'deu-z‿euros', 'lay-z‿objets', 'c'è-t‿ici'." },
      examples: ["deux‿euros", "les‿objets", "c'est‿ici", "un‿arbre"]
    },
    e_closed: {
      badge: "É fermé (e)", short: "É",
      title: { fr: "É : un son pur, sans glisser", en: "É: a pure sound, no glide" },
      tongue: { fr: "Langue en avant, mi-haute, immobile.", en: "Tongue forward, mid-high, held still." },
      lips: { fr: "Lèvres légèrement écartées, comme un sourire. Garde la forme du début à la fin.",
              en: "Lips slightly spread, like a smile. Hold that mouth shape steady from start to finish." },
      air: { fr: "Pas de glissement « é-ï » comme en anglais.", en: "No English 'ay-ee' glide at the end." },
      examples: ["café", "clé", "été", "bébé"]
    },
    e_open: {
      badge: "È ouvert (ɛ)", short: "È",
      title: { fr: "È : bouche un peu plus ouverte", en: "È: mouth a little more open" },
      tongue: { fr: "Langue en avant, un peu plus basse que pour É.", en: "Tongue forward, a bit lower than for É." },
      lips: { fr: "Mâchoire un peu plus ouverte, forme stable du début à la fin.", en: "Jaw a bit more open; hold the shape steady from start to finish." },
      air: { fr: "Un seul son stable, sans glisser.", en: "One steady sound, no glide." },
      examples: ["très", "frais", "chaise", "forêt"]
    },
    eu: {
      badge: "EU (ø / œ)", short: "EU",
      title: { fr: "EU : lèvres arrondies, langue du « é »", en: "EU: rounded lips, tongue like 'é'" },
      tongue: { fr: "Langue en avant comme pour « é ».", en: "Tongue forward, as for 'é'." },
      lips: { fr: "Arrondis les lèvres comme pour « o », en gardant la langue en avant. Forme stable.",
              en: "Round your lips as for 'o', while keeping the tongue forward. Hold the shape steady." },
      air: { fr: "Pas de « r » ajouté comme dans l'anglais « her ».", en: "Don't add an English 'r' sound like in 'her'." },
      examples: ["deux", "fleurs", "bleu", "yeux"]
    }
  };

function mouthSvg(id) {
  const P = {
    r:         { tongue: "r",      lips: "neutral", open: 10, nose: false, hl: "back", tipMark: true },
    nasal_an:  { tongue: "low",    lips: "open",    open: 22, nose: true,  hl: "soft" },
    nasal_on:  { tongue: "back",   lips: "round",   open: 10, nose: true,  hl: "soft" },
    nasal_in:  { tongue: "frontm", lips: "smile",   open: 12, nose: true,  hl: "soft" },
    u:         { tongue: "front",  lips: "pucker",  open: 6,  nose: false, hl: "front" },
    ou:        { tongue: "back",   lips: "round",   open: 7,  nose: false, hl: "back" },
    silent:    { tongue: "rest",   lips: "neutral", open: 10, nose: false, hl: "none", stop: true },
    liaison:   { tongue: "tip",    lips: "neutral", open: 10, nose: false, hl: "tip", link: true },
    e_closed:  { tongue: "frontm", lips: "smile",   open: 8,  nose: false, hl: "front", steady: true },
    e_open:    { tongue: "frontm", lips: "smile",   open: 18, nose: false, hl: "front", steady: true },
    eu:        { tongue: "frontm", lips: "round",   open: 8,  nose: false, hl: "front", steady: true }
  }[id] || { tongue: "rest", lips: "neutral", open: 10, nose: false, hl: "none" };

  const uid = "m" + id.replace(/[^a-z]/g, "");
  const d = P.open;
  const lipTop = 140;
  const lipBot = 150 + d;
  const floor = 150 + d;

  const T = {
    rest:   `M104,${floor - 14} C112,${floor - 30} 140,${floor - 38} 170,${floor - 36} C196,${floor - 34} 212,${floor - 22} 222,${floor - 4} L226,${floor + 4} C200,${floor + 12} 130,${floor + 12} 104,${floor + 4} Z`,
    low:    `M104,${floor - 8} C116,${floor - 20} 142,${floor - 26} 172,${floor - 25} C198,${floor - 24} 214,${floor - 16} 222,${floor - 2} L226,${floor + 4} C200,${floor + 12} 130,${floor + 12} 104,${floor + 4} Z`,
    front:  `M102,${floor - 16} C100,${floor - 52} 118,${floor - 66} 142,${floor - 62} C170,${floor - 58} 196,${floor - 36} 222,${floor - 4} L226,${floor + 4} C200,${floor + 12} 130,${floor + 12} 102,${floor + 4} Z`,
    frontm: `M103,${floor - 14} C104,${floor - 42} 122,${floor - 54} 146,${floor - 50} C172,${floor - 46} 198,${floor - 30} 222,${floor - 4} L226,${floor + 4} C200,${floor + 12} 130,${floor + 12} 103,${floor + 4} Z`,
    back:   `M104,${floor - 10} C118,${floor - 20} 146,${floor - 24} 170,${floor - 30} C192,${floor - 36} 204,${floor - 54} 208,${floor - 70} C220,${floor - 52} 224,${floor - 26} 224,${floor - 2} L226,${floor + 4} C200,${floor + 12} 130,${floor + 12} 104,${floor + 4} Z`,
    r:      `M104,${floor - 8} C116,${floor - 18} 144,${floor - 22} 168,${floor - 30} C190,${floor - 38} 200,${floor - 58} 206,${floor - 76} C220,${floor - 56} 224,${floor - 26} 224,${floor - 2} L226,${floor + 4} C200,${floor + 12} 130,${floor + 12} 104,${floor + 4} Z`,
    tip:    `M102,${floor - 20} C104,${floor - 40} 122,${floor - 46} 146,${floor - 42} C172,${floor - 38} 198,${floor - 26} 222,${floor - 4} L226,${floor + 4} C200,${floor + 12} 130,${floor + 12} 102,${floor + 4} Z`
  };

  const S = 'stroke="#7a2e3a" stroke-width="1.6"';
  let lips = "";
  if (P.lips === "pucker") {
    lips = `<ellipse cx="80" cy="${lipTop - 2}" rx="11" ry="8" fill="#d8606f" ${S}/><ellipse cx="80" cy="${lipBot + 2}" rx="11" ry="8" fill="#c8525f" ${S}/><ellipse cx="80" cy="${(lipTop + lipBot) / 2}" rx="3" ry="${Math.max(2, d / 3)}" fill="#3b1d27"/>`;
  } else if (P.lips === "round") {
    lips = `<ellipse cx="81" cy="${lipTop - 1}" rx="12" ry="9" fill="#d8606f" ${S}/><ellipse cx="81" cy="${lipBot + 2}" rx="12" ry="9" fill="#c8525f" ${S}/>`;
  } else if (P.lips === "smile") {
    lips = `<path d="M70,${lipTop - 2} C80,${lipTop - 12} 96,${lipTop - 10} 100,${lipTop - 2} L98,${lipTop + 5} L72,${lipTop + 5} Z" fill="#d8606f" ${S}/><path d="M68,${lipBot + 2} C76,${lipBot + 12} 94,${lipBot + 12} 100,${lipBot + 2} L98,${lipBot - 4} L70,${lipBot - 4} Z" fill="#c8525f" ${S}/>`;
  } else if (P.lips === "open") {
    lips = `<path d="M72,${lipTop - 2} C80,${lipTop - 14} 96,${lipTop - 12} 100,${lipTop - 2} L98,${lipTop + 5} L74,${lipTop + 5} Z" fill="#d8606f" ${S}/><path d="M70,${lipBot + 2} C78,${lipBot + 16} 96,${lipBot + 14} 100,${lipBot + 2} L98,${lipBot - 4} L72,${lipBot - 4} Z" fill="#c8525f" ${S}/>`;
  } else {
    lips = `<path d="M72,${lipTop - 2} C80,${lipTop - 12} 96,${lipTop - 10} 100,${lipTop - 2} L98,${lipTop + 5} L74,${lipTop + 5} Z" fill="#d8606f" ${S}/><path d="M70,${lipBot + 2} C78,${lipBot + 12} 96,${lipBot + 12} 100,${lipBot + 2} L98,${lipBot - 4} L72,${lipBot - 4} Z" fill="#c8525f" ${S}/>`;
  }

  const soft = P.nose
    ? `<path d="M206,110 C214,116 220,128 220,142" fill="none" stroke="#d2957f" stroke-width="9" stroke-linecap="round"/><ellipse cx="220" cy="147" rx="5" ry="6.5" fill="#c4536a" stroke="#7a2e3a" stroke-width="1.2"/>`
    : `<path d="M206,110 C220,110 234,114 242,124" fill="none" stroke="#d2957f" stroke-width="9" stroke-linecap="round"/><ellipse cx="243" cy="130" rx="5" ry="6.5" fill="#c4536a" stroke="#7a2e3a" stroke-width="1.2"/>`;

  const arrows = [];
  const mouthY = (lipTop + lipBot) / 2;
  if (!P.stop) {
    arrows.push(`<path d="M170,${floor - 44} C146,${floor - 42} 122,${mouthY - 4} 92,${mouthY}" fill="none" stroke="#62c3ff" stroke-width="3.4" stroke-linecap="round" marker-end="url(#${uid}b)"/>`);
  } else {
    arrows.push(`<path d="M170,${floor - 44} C146,${floor - 42} 128,${mouthY - 4} 106,${mouthY}" fill="none" stroke="#62c3ff" stroke-width="3.4" stroke-linecap="round"/>`);
    arrows.push(`<g stroke="#ff6b6b" stroke-width="3.2" stroke-linecap="round"><line x1="56" y1="${mouthY - 7}" x2="68" y2="${mouthY + 5}"/><line x1="68" y1="${mouthY - 7}" x2="56" y2="${mouthY + 5}"/></g>`);
  }
  if (P.nose) {
    arrows.push(`<path d="M214,124 C206,100 176,90 146,92 C118,94 100,104 84,116" fill="none" stroke="#c79bff" stroke-width="3.4" stroke-linecap="round" marker-end="url(#${uid}p)"/>`);
  }
  if (P.link) {
    arrows.push(`<path d="M40,222 C90,212 140,230 190,220 C226,213 256,224 296,216" fill="none" stroke="#ffd36a" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#${uid}g)"/>`);
  }

  let hl = "";
  if (P.hl === "back") hl = `<ellipse cx="206" cy="${floor - 62}" rx="16" ry="15" fill="none" stroke="#ffd36a" stroke-width="2.8" stroke-dasharray="4 3"/>`;
  if (P.hl === "front") hl = `<ellipse cx="128" cy="${floor - 50}" rx="18" ry="13" fill="none" stroke="#ffd36a" stroke-width="2.8" stroke-dasharray="4 3"/>`;
  if (P.hl === "tip") hl = `<circle cx="106" cy="${floor - 26}" r="9" fill="none" stroke="#ffd36a" stroke-width="2.8" stroke-dasharray="4 3"/>`;
  if (P.hl === "soft" && P.nose) hl = `<ellipse cx="214" cy="128" rx="16" ry="18" fill="none" stroke="#c79bff" stroke-width="2.6" stroke-dasharray="4 3"/>`;
  const tipMark = P.tipMark ? `<circle cx="106" cy="${floor - 6}" r="7.5" fill="#7fe0a8" stroke="#1f7a4a" stroke-width="1.5"/><path d="M102.5,${floor - 6} l2.5,2.6 l4.6,-5" fill="none" stroke="#0d3b22" stroke-width="2" stroke-linecap="round"/>` : "";
  const steady = P.steady ? `<path d="M52,124 L52,${lipBot + 16}" stroke="#7fe0a8" stroke-width="2.4" stroke-linecap="round"/><path d="M47,130 L52,122 L57,130 M47,${lipBot + 10} L52,${lipBot + 18} L57,${lipBot + 10}" fill="none" stroke="#7fe0a8" stroke-width="2.4" stroke-linecap="round"/>` : "";

  return `<svg class="mouth-xs" viewBox="0 0 340 236" role="img" data-sound="${id}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="${uid}skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9dcc2"/><stop offset="1" stop-color="#e7b28e"/></linearGradient>
    <linearGradient id="${uid}tongue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a96"/><stop offset="1" stop-color="#c94f63"/></linearGradient>
    <marker id="${uid}b" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#62c3ff"/></marker>
    <marker id="${uid}p" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#c79bff"/></marker>
    <marker id="${uid}g" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#ffd36a"/></marker>
  </defs>
  <rect x="1" y="1" width="338" height="234" rx="16" fill="#10131f" stroke="rgba(255,224,158,0.22)"/>
  <path d="M296,232 L296,62 C296,26 262,14 214,14 C160,14 122,32 108,62 C102,74 92,80 82,86 C70,92 66,100 72,108 L84,112 C76,118 74,126 80,132 L92,134 L94,${176 + d} C96,${200 + d * 0.6} 118,212 150,214 L236,220 Z"
        fill="url(#${uid}skin)" stroke="#5a3d2b" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M80,108 C96,96 130,88 176,88 C204,88 222,94 226,104 L214,110 L96,116 C86,116 80,112 80,108 Z" fill="#4a2634"/>
  <ellipse cx="77" cy="105" rx="4.5" ry="3" transform="rotate(-30 77 105)" fill="#2a1622"/>
  <path d="M98,124 L206,118 C226,118 236,132 234,156 L232,206 L100,206 Z" fill="#3b1d27"/>
  <path d="M98,122 C126,110 166,106 206,110" fill="none" stroke="#e7a893" stroke-width="7" stroke-linecap="round"/>
  ${soft}
  <path d="${T[P.tongue] || T.rest}" fill="url(#${uid}tongue)" stroke="#7a2e3a" stroke-width="1.8" stroke-linejoin="round"/>
  ${hl}
  ${tipMark}
  <path d="M92,124 L101,124 L101,142 L95,143 C92,138 91,130 92,124 Z" fill="#fffaf0" stroke="#8a7a66" stroke-width="1.2"/>
  <path d="M93,${lipBot - 8} L101,${lipBot - 8} L101,${lipBot + 8} L95,${lipBot + 8} C92,${lipBot + 2} 92,${lipBot - 3} 93,${lipBot - 8} Z" fill="#fffaf0" stroke="#8a7a66" stroke-width="1.2"/>
  ${lips}
  ${steady}
  ${arrows.join("")}
  <path d="M236,150 C240,172 240,196 238,220" fill="none" stroke="#6a3038" stroke-width="2.4" opacity="0.7"/>
  <g font-family="-apple-system, Segoe UI, Roboto, sans-serif" font-weight="800" paint-order="stroke" stroke="#10131f" stroke-width="3" stroke-linejoin="round">
    <text x="40" y="${lipTop - 18}" font-size="12" fill="#ffb3bd" text-anchor="middle">lèvres</text>
    <text x="160" y="${Math.min(200, floor + 30)}" font-size="12" fill="#ffe1e5" text-anchor="middle">langue</text>
    <text x="160" y="80" font-size="12" fill="#d9c2ff" text-anchor="middle">nez</text>
    <text x="150" y="104" font-size="10.5" fill="#fff1e8" text-anchor="middle">palais</text>
    <text x="${P.nose ? 262 : 282}" y="${P.nose ? 160 : 136}" font-size="12" fill="#ffd0d6" text-anchor="middle">luette</text>
  </g>
  <g font-family="-apple-system, Segoe UI, Roboto, sans-serif" font-size="10.5" font-weight="800">
    <rect x="262" y="196" width="72" height="34" rx="8" fill="rgba(16,19,31,0.85)" stroke="rgba(255,224,158,0.25)"/>
    <line x1="270" y1="207" x2="286" y2="207" stroke="#62c3ff" stroke-width="3" stroke-linecap="round"/><text x="291" y="211" fill="#bfe6ff">bouche</text>
    <line x1="270" y1="221" x2="286" y2="221" stroke="#c79bff" stroke-width="3" stroke-linecap="round"/><text x="291" y="225" fill="#d9c2ff">nez</text>
  </g>
</svg>`;
}

  function alignWords(targetWords, heardWords) {
    const n = targetWords.length, m = heardWords.length;
    const T = targetWords.map(normWord), H = heardWords.map(normWord);
    const sim = (i, j) => {
      const a = T[i], b = H[j];
      if (a === b) return 1;
      const pa = phoneticKey(targetWords[i]), pb = phoneticKey(heardWords[j]);
      const s1 = similarity(a, b);
      const s2 = pa && pb ? similarity(pa, pb) * 0.95 : 0;
      return Math.max(s1, s2);
    };
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    const bt = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++) { dp[i][0] = -0.6 * i; bt[i][0] = 1; }
    for (let j = 1; j <= m; j++) { dp[0][j] = -0.25 * j; bt[0][j] = 2; }
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const diag = dp[i - 1][j - 1] + (sim(i - 1, j - 1) * 1.2 - 0.2);
        const up = dp[i - 1][j] - 0.6;
        const left = dp[i][j - 1] - 0.25;
        let best = diag, b = 0;
        if (up > best) { best = up; b = 1; }
        if (left > best) { best = left; b = 2; }
        dp[i][j] = best; bt[i][j] = b;
      }
    }
    const pairs = new Array(n).fill(null);
    let i = n, j = m;
    while (i > 0 || j > 0) {
      const b = (i === 0) ? 2 : (j === 0 ? 1 : bt[i][j]);
      if (b === 0) { pairs[i - 1] = { heard: heardWords[j - 1], score: sim(i - 1, j - 1) }; i--; j--; }
      else if (b === 1) { i--; }
      else { j--; }
    }
    return pairs;
  }

  function classify(score, exact) {
    if (exact || score >= 0.92) return "green";
    if (score >= 0.6) return "amber";
    return "coral";
  }

  function grade(opts) {
    const target = opts.target || "";
    const tw = words(target);
    const alts = (opts.alternatives || []).map(a => (a || "").trim()).filter(Boolean);
    const audio = opts.audio || null;
    const notes = [];

    if (audio) {
      if (audio.duration > 0 && audio.peak < 0.035) notes.push({ id: "quiet", fr: "Micro très faible : rapproche-toi du micro et parle plus fort.", en: "Mic input was very quiet: move closer to the mic and speak a bit louder." });
      if (audio.cutStart) notes.push({ id: "cutStart", fr: "Le début est coupé : commence à parler juste après le départ.", en: "The start was cut off: begin speaking right after recording starts." });
      if (audio.cutEnd) notes.push({ id: "cutEnd", fr: "La fin est coupée : finis ton mot avant d'arrêter.", en: "The end was cut off: finish the word before stopping." });
      const expected = Math.max(0.35, tw.length * 0.26);
      if (audio.voicedDuration > 0 && audio.voicedDuration < expected * 0.45 && tw.length >= 2) notes.push({ id: "short", fr: "Très rapide ou incomplet : prends ton temps, syllabe par syllabe.", en: "Very fast or incomplete: slow down and say each syllable." });
      if (audio.voicedDuration > tw.length * 1.3 + 1.5) notes.push({ id: "slow", fr: "Un peu hésitant : essaie de dire la phrase d'un seul souffle.", en: "A bit hesitant: try saying the phrase in one smooth breath." });
    }

    const recognition = opts.recognition || (alts.length ? "ok" : "none");
    if (recognition !== "ok" || !alts.length) {
      return {
        scored: false, recognition, score: null,
        words: tw.map((w) => ({ word: w, status: "neutral", heard: "" })),
        heard: "", notes, audio
      };
    }

    let bestAlt = alts[0], bestTotal = -1;
    const perWordBest = tw.map(() => ({ score: 0, heard: "", exact: false }));
    for (const alt of alts) {
      const hw = words(alt);
      const pairs = alignWords(tw, hw);
      let total = 0;
      pairs.forEach((p, i) => {
        const s = p ? p.score : 0;
        total += s;
        const exact = p ? normWord(p.heard) === normWord(tw[i]) : false;
        if (s > perWordBest[i].score || (s === perWordBest[i].score && exact && !perWordBest[i].exact)) {
          perWordBest[i] = { score: s, heard: p ? p.heard : "", exact };
        }
      });
      const joinedT = tw.map(normWord).join("");
      const joinedH = hw.map(normWord).join("");
      total = total / Math.max(1, tw.length) * 0.8 + similarity(joinedT, joinedH) * 0.2;
      if (total > bestTotal) { bestTotal = total; bestAlt = alt; }
    }

    const joinedHeard = alts.map(a => words(a).map(normWord).join("")).join("|");
    const joinedPhon = alts.map(a => words(a).map(phoneticKey).join("")).join("|");
    const wordResults = tw.map((w, i) => {
      let s = perWordBest[i].score;
      let exact = perWordBest[i].exact;
      const nw = normWord(w);
      if (!exact && nw.length >= 3 && alts.some(a => words(a).some(h => { const nh = normWord(h); return nh === nw || (nh.startsWith(nw) && nh.length - nw.length <= 1 && !nh.startsWith(nw + "t")); }))) { s = Math.max(s, 0.95); exact = true; }
      if (!exact && nw.length >= 3) {
        const pk = phoneticKey(w);
        if (pk.length >= 2 && joinedPhon.split("|").some(h => h.includes(pk))) s = Math.max(s, 0.8);
      }
      return { word: w, status: classify(s, exact), heard: perWordBest[i].heard || "", match: Math.round(s * 100) };
    });

    const weights = { green: 1, amber: 0.6, coral: 0 };
    let score = Math.round(100 * wordResults.reduce((a, w) => a + weights[w.status], 0) / Math.max(1, wordResults.length));
    if (audio && audio.duration > 0 && audio.peak < 0.035) score = Math.max(0, score - 8);

    let label;
    if (score >= 85) label = { fr: "Excellent", en: "Excellent" };
    else if (score >= 60) label = { fr: "Presque — peaufine ces sons", en: "Close — polish these sounds" };
    else label = { fr: "On travaille ces sons", en: "Let's shape these sounds" };

    return { scored: true, recognition: "ok", score, label, words: wordResults, heard: bestAlt, alternatives: alts, notes, audio };
  }

  function coachingPlan(phrase, result) {
    const analysis = analyzePhrase(phrase);
    const statuses = result && result.words ? result.words : [];
    const pri = (id) => { const k = PRIORITY.indexOf(id); return k < 0 ? 99 : k; };
    const items = [];
    analysis.forEach((a, i) => {
      const st = statuses[i] ? statuses[i].status : "neutral";
      a.sounds.forEach(s => items.push({ sound: s.id, word: a.word, next: a.next, status: st, idx: i }));
    });
    const weak = items.filter(it => it.status === "coral" || it.status === "amber");
    const rank = { coral: 0, amber: 1, neutral: 2, green: 3 };
    let plan;
    if (result && result.scored && result.score >= 85) {
      plan = items.slice().sort((a, b) => pri(a.sound) - pri(b.sound)).slice(0, 1).map(p => Object.assign({ polish: true }, p));
    } else if (weak.length) {
      plan = weak.sort((a, b) => rank[a.status] - rank[b.status] || pri(a.sound) - pri(b.sound));
    } else {
      plan = items.slice().sort((a, b) => pri(a.sound) - pri(b.sound));
    }
    const seen = new Set();
    const dedup = [];
    for (const p of plan) {
      if (seen.has(p.sound)) continue;
      seen.add(p.sound);
      dedup.push(p);
    }
    return { plan: dedup.slice(0, 3), analysis };
  }

  return {
    words, normWord, phoneticKey, levenshtein, similarity,
    analyzePhrase, soundsInWord, SOUNDS, mouthSvg, grade, coachingPlan, PRIORITY
  };
})();
