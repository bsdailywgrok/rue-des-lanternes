window.GAME_DATA = {
  sceneSize: { w: 1200, h: 1600 },

  times: [
    { id: "morning", icon: "☀️", fr: "Matin", en: "Morning", mix: 0.0, lanternOn: false },
    { id: "golden",  icon: "🌅", fr: "Doré",  en: "Golden Hour", mix: 0.48, lanternOn: true },
    { id: "evening", icon: "🌆", fr: "Soir",  en: "Evening", mix: 1.0, lanternOn: true }
  ],

  immersionModes: [
    { id: "training",  badge: "EN→FR", fr: "Entraînement", en: "Training" },
    { id: "peek",      badge: "?",     fr: "Coup d'œil",   en: "Peek" },
    { id: "immersion", badge: "FR",    fr: "Immersion",    en: "Pure French" }
  ],

  ui: {
    play:       { fr: "Jouer",         en: "Play" },
    journal:    { fr: "Carnet",        en: "Notebook" },
    accent:     { fr: "Studio Accent", en: "Accent Studio" },
    listen:     { fr: "Écouter",       en: "Listen" },
    slow:       { fr: "Lent",          en: "Slow" },
    hint:       { fr: "Indice",        en: "Hint" },
    speak:      { fr: "Parler",        en: "Speak" },
    accentGuide:{ fr: "🔊 Écoute → 🎙️ Parle", en: "Tap 🔊 to listen, then tap 🎙️ and say the French phrase" },
    recording:  { fr: "🎙️ Je t'écoute...", en: "Listening… speak clearly in French" },
    heardYou:   { fr: "Tu as dit :", en: "Heard:" },
    bravo:      { fr: "Bravo !", en: "Well done!" },
    carrying:   { fr: "Tu portes :", en: "Carrying:" },
    allDone:    { fr: "Toutes les lanternes brillent !", en: "All 12 lanterns are lit! You mastered the street!" }
  },

  accentCues: {
    nasal: {
      badge: "on / an / in",
      tipEn: "Nasal vowels: let air flow gently through your nose — don't pronounce a hard 'n' at the end.",
      examples: ["croiss(an)t", "p(ain)", "b(on)"],
      beats: [1, 1, 1, 1, 1, 1.35],
      svg: `<svg viewBox="0 0 120 92" width="106" height="80">
        <path d="M22,74 C24,52 34,34 52,24 C66,18 76,26 78,38 L86,46 L77,50 C77,57 74,64 68,69 C60,76 46,78 22,74 Z" fill="#f7d5b6" stroke="#4a3728" stroke-width="2.5"/>
        <circle cx="62" cy="36" r="2.6" fill="#4a3728"/>
        <path d="M62,56 Q69,56 75,54" fill="none" stroke="#4a3728" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M52,48 Q64,34 86,34" fill="none" stroke="#e68a2e" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 4"/>
        <path d="M84,29 L95,24 M86,36 L98,35 M84,42 L95,46" stroke="#f5b942" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="98" cy="24" r="3" fill="#f5b942"/>
      </svg>`
    },
    u_vs_ou: {
      badge: "u  ≠  ou",
      tipEn: "French 'u': round your lips tight like 'oo', while keeping your tongue forward like 'ee'.",
      examples: ["d(u)", "j(u)s", "s(u)cre"],
      beats: [1, 1, 1, 1, 1, 1.3],
      svg: `<svg viewBox="0 0 120 92" width="106" height="80">
        <circle cx="42" cy="46" r="26" fill="#f7d5b6" stroke="#4a3728" stroke-width="2.5"/>
        <circle cx="42" cy="46" r="10" fill="#c94b5b" stroke="#4a3728" stroke-width="2.5"/>
        <circle cx="42" cy="46" r="4.5" fill="#2a161b"/>
        <path d="M74,46 L104,46" stroke="#2ea6a6" stroke-width="3" stroke-linecap="round"/>
        <path d="M97,39 L106,46 L97,53" fill="none" stroke="#2ea6a6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="42" cy="14" r="4" fill="#2ea6a6"/>
      </svg>`
    },
    uvular_r: {
      badge: "r  (ʁ)",
      tipEn: "French 'r': soft gentle purr in the back of the throat — never roll the tip of your tongue.",
      examples: ["(r)ega(r)de", "t(r)op", "me(r)ci"],
      beats: [1, 1, 1, 1, 1, 1.35],
      svg: `<svg viewBox="0 0 120 92" width="106" height="80">
        <path d="M26,76 C28,50 38,30 56,22 C70,17 80,26 82,38 L89,46 L80,50 C79,60 72,70 60,76 Z" fill="#f7d5b6" stroke="#4a3728" stroke-width="2.5"/>
        <path d="M46,56 C52,50 62,50 68,54" fill="none" stroke="#c94b5b" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="44" cy="56" r="7" fill="none" stroke="#9368d6" stroke-width="2.5"/>
        <circle cx="44" cy="56" r="13" fill="none" stroke="#9368d6" stroke-width="2" stroke-dasharray="3 3"/>
        <path d="M36,68 Q44,62 52,68" fill="none" stroke="#9368d6" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`
    },
    liaison: {
      badge: "t·i / s·o (liaison)",
      tipEn: "Liaison: link a silent ending consonant smoothly into the next vowel ('c'est-t-ici', 'les-z-objets').",
      examples: ["c'es(t)-ici", "le(s)-objets", "deu(x)-euros"],
      beats: [1, 1, 1, 1, 1, 1.35],
      svg: `<svg viewBox="0 0 120 92" width="106" height="80">
        <circle cx="34" cy="44" r="18" fill="#5aa2d6" opacity="0.28" stroke="#5aa2d6" stroke-width="2.5"/>
        <circle cx="86" cy="44" r="18" fill="#f5b942" opacity="0.28" stroke="#f5b942" stroke-width="2.5"/>
        <text x="34" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">s</text>
        <text x="86" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">o</text>
        <path d="M34,66 Q60,86 86,66" fill="none" stroke="#f5b942" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="60" cy="76" r="4" fill="#ffe28a"/>
      </svg>`
    }
  },

  locations: [
    {
      id: "boulangerie",
      name: "La Boulangerie",
      en: "The Bakery",
      icon: "🥐",
      hasRain: false,
      anchors: {
        lanterns: [[326, 493], [671, 479], [996, 493]],
        sunbeam: [426, 697],
        steam: [[795, 845], [870, 789]]
      },
      npc: {
        id: "colette",
        name: "Colette",
        x: 355,
        y: 865,
        greetingClip: "colette_greet",
        greetingText: "Bonjour ! Bienvenue à la boulangerie !",
        greetingEn: "Hello! Welcome to the bakery!",
        wrongClip: "colette_wrong",
        wrongText: "Hmm, presque ! Regarde bien ce que je montre.",
        wrongEn: "Hmm, almost! Look closely at what I'm pointing to.",
        doneClip: "colette_done",
        doneText: "Bravo ! Tu connais toute ma boulangerie !",
        doneEn: "Well done! You know my whole bakery!"
      },
      objects: [
        { id: "baguette",  word: "la baguette",           en: "the baguette",         html: "la baguett<span class='silent'>e</span>",                            gender: "f", x: 565, y: 702, scale: 1.05, wordClip: "w_baguette",  phraseClip: "p_baguette",  phraseText: "Une baguette bien fraîche, s'il vous plaît.", phraseEn: "A nice fresh baguette, please." },
        { id: "tarte",     word: "la tarte aux fraises",  en: "the strawberry tart",  html: "la tart<span class='silent'>e</span> au<span class='silent'>x</span> frais<span class='silent'>es</span>", gender: "f", x: 695, y: 710, scale: 1.02, wordClip: "w_tarte",     phraseClip: "p_tarte",     phraseText: "Oh, la tarte aux fraises est délicieuse !",   phraseEn: "Oh, the strawberry tart is delicious!" },
        { id: "cloche",    word: "la cloche",             en: "the shop bell",        html: "la cloch<span class='silent'>e</span>",                              gender: "f", x: 468, y: 866, scale: 1.0,  wordClip: "w_cloche",    phraseClip: "p_cloche",    phraseText: "Dring ! On sonne la cloche !",                phraseEn: "Ding! Let's ring the bell!" },
        { id: "croissant", word: "le croissant",          en: "the croissant",        html: "le croiss<span class='nasal'>an</span><span class='silent'>t</span>", gender: "m", x: 575, y: 874, scale: 1.12, wordClip: "w_croissant", phraseClip: "p_croissant", phraseText: "Un croissant tout chaud, s'il vous plaît !",  phraseEn: "A nice warm croissant, please!" },
        { id: "painchoc",  word: "le pain au chocolat",   en: "chocolate croissant",  html: "le p<span class='nasal'>ain</span> au chocola<span class='silent'>t</span>", gender: "m", x: 692, y: 874, scale: 1.1,  wordClip: "w_painchoc",  phraseClip: "p_painchoc",  phraseText: "Je voudrais un pain au chocolat.",            phraseEn: "I would like a pain au chocolat." },
        { id: "chocolat",  word: "le chocolat chaud",     en: "hot chocolate",        html: "le chocola<span class='silent'>t</span> chau<span class='silent'>d</span>", gender: "m", x: 798, y: 868, scale: 1.08, wordClip: "w_chocolat",  phraseClip: "p_chocolat",  phraseText: "Mmm, un bon chocolat chaud !",                phraseEn: "Mmm, a nice hot chocolate!" },
        { id: "eaufroide", word: "l'eau froide",          en: "cold water",           html: "l'eau froid<span class='silent'>e</span>",                           gender: "f", x: 522, y: 896, scale: 1.04, wordClip: "w_eaufroide", phraseClip: "p_eaufroide", phraseText: "Une bouteille d'eau froide, merci.",          phraseEn: "A bottle of cold water, thank you." },
        { id: "sac",       word: "le sac",                en: "the paper bag",        html: "le sac",                                                             gender: "m", x: 868, y: 886, scale: 1.08, wordClip: "w_sac",       phraseClip: "p_sac",       phraseText: "Je mets tout dans le sac en papier.",         phraseEn: "I'm putting everything in the paper bag." }
      ],
      quests: [
        {
          id: "b1", type: "give", targetObj: "croissant",
          promptClip: "colette_q1", promptText: "Tu veux goûter ? Donne-moi le croissant, là !",
          promptEn: "Want a taste? Hand me the croissant, right there!",
          hintClip: "colette_q1_hint", hintText: "Regarde sur le comptoir : le croissant !",
          hintEn: "Look on the counter: the croissant!",
          okClip: "colette_q1_ok", okText: "Super ! Un bon croissant tout doré !",
          okEn: "Awesome! A lovely golden croissant!",
          pointAtStart: true
        },
        {
          id: "b2", type: "give", targetObj: "chocolat",
          promptClip: "colette_q2", promptText: "Maintenant, j'ai envie d'un chocolat chaud !",
          promptEn: "Now, I'm craving a hot chocolate!",
          hintClip: "colette_q2_hint", hintText: "C'est la tasse fumante : le chocolat chaud !",
          hintEn: "It's the steaming mug: the hot chocolate!",
          okClip: "colette_q2_ok", okText: "Mmm, parfait ! Merci beaucoup !",
          okEn: "Mmm, perfect! Thank you very much!",
          pointAtStart: false
        },
        {
          id: "b3", type: "speak", cue: "nasal",
          promptClip: "colette_q3", promptText: "À toi de commander ! Dis : Un croissant, s'il vous plaît.",
          promptEn: "Your turn to order! Say: 'Un croissant, s'il vous plaît.' (One croissant, please.)",
          targetClip: "colette_q3_target", targetPhrase: "Un croissant, s'il vous plaît.",
          targetEn: "One croissant, please.",
          targetHtml: "<span class='nasal'>Un</span> croiss<span class='nasal'>an</span><span class='silent'>t</span>, s'il vou<span class='silent'>s</span> plaî<span class='silent'>t</span>.",
          keywords: ["croissant", "plait", "plaît", "un"],
          retryClip: "colette_q3_retry", retryText: "Presque ! Écoute bien le son 'an' dans croissant, et réessaie !",
          retryEn: "Almost! Listen closely to the nasal 'an' sound in 'croissant', and try again!",
          okClip: "colette_q3_ok", okText: "Oh là là, quel bel accent ! Bravo !",
          okEn: "Oh my, what a lovely accent! Bravo!"
        }
      ]
    },
    {
      id: "cafe",
      name: "Le Café",
      en: "The Café",
      icon: "☕",
      hasRain: true,
      anchors: {
        lanterns: [[351, 597], [631, 592], [911, 597]],
        sunbeam: [631, 592],
        steam: [[555, 860]]
      },
      npc: {
        id: "mehdi",
        name: "Mehdi",
        x: 350,
        y: 930,
        greetingClip: "mehdi_greet",
        greetingText: "Salut ! Installe-toi à la terrasse du café !",
        greetingEn: "Hi! Have a seat on the café terrace!",
        wrongClip: "mehdi_wrong",
        wrongText: "Pas tout à fait ! Regarde sur la table.",
        wrongEn: "Not quite! Take a look on the table.",
        doneClip: "mehdi_done",
        doneText: "Tu es un vrai habitué du café maintenant !",
        doneEn: "You're a real café regular now!"
      },
      objects: [
        { id: "cuillere", word: "la cuillère",      en: "the spoon",       html: "la cuillèr<span class='silent'>e</span>",                            gender: "f", x: 490, y: 912, scale: 1.0,  wordClip: "w_cuillere", phraseClip: "p_cuillere", phraseText: "Voici une petite cuillère.",                  phraseEn: "Here is a little spoon." },
        { id: "cafe",     word: "le café",          en: "the coffee",      html: "le café",                                                            gender: "m", x: 558, y: 878, scale: 1.08, wordClip: "w_cafe",     phraseClip: "p_cafe",     phraseText: "Un café bien chaud, s'il vous plaît.",        phraseEn: "A nice hot coffee, please." },
        { id: "sucre",    word: "le sucre",         en: "the sugar",       html: "le s<span class='u-sound'>u</span>cr<span class='silent'>e</span>",   gender: "m", x: 618, y: 932, scale: 1.05, wordClip: "w_sucre",    phraseClip: "p_sucre",    phraseText: "Tu prends du sucre ?",                        phraseEn: "Do you take sugar?" },
        { id: "jus",      word: "le jus d'orange",  en: "orange juice",    html: "le j<span class='u-sound'>u</span><span class='silent'>s</span> d'orang<span class='silent'>e</span>", gender: "m", x: 678, y: 872, scale: 1.08, wordClip: "w_jus",      phraseClip: "p_jus",      phraseText: "Un jus d'orange pressé, c'est frais !",       phraseEn: "Freshly squeezed orange juice — so fresh!" },
        { id: "euros",    word: "deux euros",       en: "two euros",       html: "deu<span class='silent'>x</span> euro<span class='silent'>s</span>",  gender: "p", x: 732, y: 932, scale: 1.06, wordClip: "w_euros",    phraseClip: "p_euros",    phraseText: "Ça fait deux euros, merci ! De rien !",       phraseEn: "That's two euros, thanks! You're welcome!" },
        { id: "verre",    word: "le verre d'eau",   en: "glass of water",  html: "le verr<span class='silent'>e</span> d'eau",                         gender: "m", x: 790, y: 892, scale: 1.06, wordClip: "w_verre",    phraseClip: "p_verre",    phraseText: "Un verre d'eau fraîche, merci.",              phraseEn: "A glass of cool water, thank you." },
        { id: "table",    word: "la table",         en: "the table",       html: "la tabl<span class='silent'>e</span>",                               gender: "f", x: 605, y: 998, scale: 1.0,  wordClip: "w_table",    phraseClip: "p_table",    phraseText: "Cette table au soleil est libre !",           phraseEn: "This table in the sun is free!" },
        { id: "chaise",   word: "la chaise",        en: "the chair",       html: "la chais<span class='silent'>e</span>",                              gender: "f", x: 876, y: 944, scale: 1.05, wordClip: "w_chaise",   phraseClip: "p_chaise",   phraseText: "Assieds-toi sur la chaise.",                  phraseEn: "Have a seat on the chair." }
      ],
      quests: [
        {
          id: "c1", type: "give", targetObj: "jus",
          promptClip: "mehdi_q1", promptText: "J'ai soif ! Tu me passes le jus d'orange ?",
          promptEn: "I'm thirsty! Can you pass me the orange juice?",
          hintClip: "mehdi_q1_hint", hintText: "C'est le grand verre orange sur la table !",
          hintEn: "It's the tall orange glass on the table!",
          okClip: "mehdi_q1_ok", okText: "Génial ! Merci !",
          okEn: "Awesome! Thank you!",
          pointAtStart: true
        },
        {
          id: "c2", type: "give", targetObj: "euros",
          promptClip: "mehdi_q2", promptText: "C'est l'heure de payer : ça fait deux euros !",
          promptEn: "Time to pay: that's two euros!",
          hintClip: "mehdi_q2_hint", hintText: "Les petites pièces sur la table : deux euros !",
          hintEn: "The little coins on the table: two euros!",
          okClip: "mehdi_q2_ok", okText: "Merci beaucoup ! De rien !",
          okEn: "Thank you very much! You're welcome!",
          pointAtStart: false
        },
        {
          id: "c3", type: "speak", cue: "u_vs_ou",
          promptClip: "mehdi_q3", promptText: "Essaie de dire avec un beau 'u' français : Du jus et du sucre.",
          promptEn: "Try saying with a crisp French 'u': 'Du jus et du sucre.' (Some juice and some sugar.)",
          targetClip: "mehdi_q3_target", targetPhrase: "Du jus et du sucre.",
          targetEn: "Some juice and some sugar.",
          targetHtml: "D<span class='u-sound'>u</span> j<span class='u-sound'>u</span><span class='silent'>s</span> e<span class='silent'>t</span> d<span class='u-sound'>u</span> s<span class='u-sound'>u</span>cr<span class='silent'>e</span>.",
          keywords: ["jus", "sucre", "du"],
          retryClip: "mehdi_q3_retry", retryText: "Arrondis bien les lèvres pour le 'u' : du, jus, sucre !",
          retryEn: "Round your lips tightly for the French 'u': du, jus, sucre!",
          okClip: "mehdi_q3_ok", okText: "Incroyable ! Ton 'u' français est impeccable !",
          okEn: "Incredible! Your French 'u' is spotless!"
        }
      ]
    },
    {
      id: "parc",
      name: "Le Parc",
      en: "The Park",
      icon: "🌳",
      hasRain: true,
      anchors: {
        lanterns: [[287, 557], [913, 557]],
        sunbeam: [600, 560],
        steam: []
      },
      npc: {
        id: "leo",
        name: "Léo",
        x: 345,
        y: 952,
        greetingClip: "leo_greet",
        greetingText: "Coucou ! Viens jouer au parc avec mon chien !",
        greetingEn: "Hey! Come play in the park with my dog!",
        wrongClip: "leo_wrong",
        wrongText: "Oups, c'est pas celui-là ! Regarde bien.",
        wrongEn: "Oops, not that one! Look closely.",
        doneClip: "leo_done",
        doneText: "Trop fort ! On a super bien joué au parc !",
        doneEn: "Too cool! We had a blast playing in the park!"
      },
      objects: [
        { id: "arbre",     word: "l'arbre",        en: "the tree",       html: "l'a<span class='r-sound'>r</span>b<span class='r-sound'>r</span><span class='silent'>e</span>", gender: "m", x: 878, y: 638, scale: 1.05, wordClip: "w_arbre",     phraseClip: "p_arbre",     phraseText: "Quel grand arbre vert !",                     phraseEn: "What a big green tree!" },
        { id: "fontaine",  word: "la fontaine",    en: "the fountain",   html: "la f<span class='nasal'>on</span>tain<span class='silent'>e</span>", gender: "f", x: 600, y: 822, scale: 1.06, wordClip: "w_fontaine",  phraseClip: "p_fontaine",  phraseText: "L'eau de la fontaine brille au soleil.",      phraseEn: "The fountain water sparkles in the sun." },
        { id: "velo",      word: "le vélo",        en: "the bicycle",    html: "le vélo",                                                            gender: "m", x: 455, y: 882, scale: 1.06, wordClip: "w_velo",      phraseClip: "p_velo",      phraseText: "J'adore faire du vélo au parc !",             phraseEn: "I love riding a bike in the park!" },
        { id: "banc",      word: "le banc",        en: "the park bench", html: "le b<span class='nasal'>an</span><span class='silent'>c</span>",      gender: "m", x: 842, y: 912, scale: 1.05, wordClip: "w_banc",      phraseClip: "p_banc",      phraseText: "On se repose un peu sur le banc ?",           phraseEn: "Shall we rest a bit on the bench?" },
        { id: "chien",     word: "le chien",       en: "the dog",        html: "le chi<span class='nasal'>en</span>",                                gender: "m", x: 446, y: 985, scale: 1.12, wordClip: "w_chien",     phraseClip: "p_chien",     phraseText: "Le petit chien adore jouer !",                phraseEn: "The little dog loves to play!" },
        { id: "ballrouge", word: "la balle rouge", en: "the red ball",   html: "la ball<span class='silent'>e</span> <span class='r-sound'>r</span>oug<span class='silent'>e</span>", gender: "f", x: 570, y: 992, scale: 1.08, wordClip: "w_ballrouge", phraseClip: "p_ballrouge", phraseText: "Lance la balle rouge !",                      phraseEn: "Throw the red ball!" },
        { id: "ballbleue", word: "la balle bleue", en: "the blue ball",  html: "la ball<span class='silent'>e</span> bleu<span class='silent'>e</span>", gender: "f", x: 678, y: 1002, scale: 1.08, wordClip: "w_ballbleue", phraseClip: "p_ballbleue", phraseText: "Attrape la balle bleue !",                    phraseEn: "Catch the blue ball!" },
        { id: "skate",     word: "le skate",       en: "the skateboard", html: "le skat<span class='silent'>e</span>",                               gender: "m", x: 798, y: 998, scale: 1.08, wordClip: "w_skate",     phraseClip: "p_skate",     phraseText: "Regarde mon skate, il roule trop vite !",     phraseEn: "Look at my skateboard, it rolls so fast!" }
      ],
      quests: [
        {
          id: "p1", type: "give", targetObj: "ballrouge",
          promptClip: "leo_q1", promptText: "Lance la balle rouge à mon chien !",
          promptEn: "Throw the red ball to my dog!",
          hintClip: "leo_q1_hint", hintText: "C'est la balle rouge par terre, pas la bleue !",
          hintEn: "It's the red ball on the ground, not the blue one!",
          okClip: "leo_q1_ok", okText: "Ouais ! Wouf wouf ! Il adore la balle rouge !",
          okEn: "Yeah! Woof woof! He loves the red ball!",
          pointAtStart: true
        },
        {
          id: "p2", type: "give", targetObj: "skate",
          promptClip: "leo_q2", promptText: "Cool ! Maintenant, tu me passes mon skate ?",
          promptEn: "Cool! Now, can you pass me my skateboard?",
          hintClip: "leo_q2_hint", hintText: "La planche à roulettes à droite : le skate !",
          hintEn: "The skateboard on the right: 'le skate'!",
          okClip: "leo_q2_ok", okText: "Trop cool ! Merci !",
          okEn: "So cool! Thanks!",
          pointAtStart: false
        },
        {
          id: "p3", type: "speak", cue: "uvular_r",
          promptClip: "leo_q3", promptText: "À toi ! Fais rouler doucement le 'r' : Regarde, c'est trop bien !",
          promptEn: "Your turn! Softly vibrate the French 'r': 'Regarde, c'est trop bien!' (Look, that's so cool!)",
          targetClip: "leo_q3_target", targetPhrase: "Regarde, c'est trop bien !",
          targetEn: "Look, that's so cool!",
          targetHtml: "<span class='r-sound'>R</span>ega<span class='r-sound'>r</span>d<span class='silent'>e</span>, c'es<span class='silent'>t</span> t<span class='r-sound'>r</span>o<span class='silent'>p</span> bi<span class='nasal'>en</span> !",
          keywords: ["regarde", "trop", "bien"],
          retryClip: "leo_q3_retry", retryText: "Presque ! Doucement au fond de la gorge : re-gar-de, trop bien !",
          retryEn: "Almost! Gently in the back of the throat: re-gar-de, trop bien!",
          okClip: "leo_q3_ok", okText: "Wouah, trop stylé ton accent français !",
          okEn: "Whoa, your French accent is so stylish!"
        }
      ]
    },
    {
      id: "boutique",
      name: "La Petite Boutique",
      en: "The Little Shop",
      icon: "🏮",
      hasRain: false,
      anchors: {
        lanterns: [[341, 504], [670, 488], [989, 504]],
        sunbeam: [600, 560],
        steam: []
      },
      npc: {
        id: "solange",
        name: "Mme Solange",
        x: 355,
        y: 865,
        greetingClip: "solange_greet",
        greetingText: "Bonsoir, mon enfant ! Entre dans ma petite boutique.",
        greetingEn: "Good evening, dear! Step inside my little shop.",
        wrongClip: "solange_wrong",
        wrongText: "Oh, ce n'est pas ça... Cherche encore un petit peu.",
        wrongEn: "Oh, that's not it… look around just a little more.",
        doneClip: "solange_done",
        doneText: "Toutes les lanternes de la rue brillent grâce à toi !",
        doneEn: "All the lanterns on the street shine thanks to you!"
      },
      objects: [
        { id: "lanterne",  word: "la lanterne",  en: "the lantern",    html: "la l<span class='nasal'>an</span>te<span class='r-sound'>r</span>n<span class='silent'>e</span>", gender: "f", x: 488, y: 668, scale: 1.04, wordClip: "w_lanterne",  phraseClip: "p_lanterne",  phraseText: "Allume la lanterne, elle brille si fort !",   phraseEn: "Light the lantern, it shines so brightly!" },
        { id: "livre",     word: "le livre",     en: "the book",       html: "le liv<span class='r-sound'>r</span><span class='silent'>e</span>",  gender: "m", x: 616, y: 668, scale: 1.05, wordClip: "w_livre",     phraseClip: "p_livre",     phraseText: "Un vieux livre plein d'histoires.",           phraseEn: "An old book full of stories." },
        { id: "lunettes",  word: "les lunettes", en: "the glasses",    html: "le<span class='silent'>s</span> l<span class='u-sound'>u</span>nett<span class='silent'>es</span>", gender: "p", x: 744, y: 742, scale: 1.08, wordClip: "w_lunettes",  phraseClip: "p_lunettes",  phraseText: "Voilà mes lunettes !",                        phraseEn: "There are my glasses!" },
        { id: "boite",     word: "la boîte",     en: "the wooden box", html: "la boît<span class='silent'>e</span>",                               gender: "f", x: 852, y: 744, scale: 1.04, wordClip: "w_boite",     phraseClip: "p_boite",     phraseText: "Qu'est-ce qu'il y a dans la boîte ?",         phraseEn: "What is inside the box?" },
        { id: "chat",      word: "le chat",      en: "the cat",        html: "le cha<span class='silent'>t</span>",                                gender: "m", x: 492, y: 878, scale: 1.12, wordClip: "w_chat",      phraseClip: "p_chat",      phraseText: "Ronron... Le chat dort sur le comptoir.",     phraseEn: "Purr… The cat is sleeping on the counter." },
        { id: "fleurs",    word: "les fleurs",   en: "the flowers",    html: "le<span class='silent'>s</span> fleu<span class='r-sound'>r</span><span class='silent'>s</span>", gender: "p", x: 618, y: 872, scale: 1.08, wordClip: "w_fleurs",    phraseClip: "p_fleurs",    phraseText: "Ces fleurs sentent tellement bon !",          phraseEn: "These flowers smell so wonderful!" },
        { id: "cle",       word: "la clé",       en: "the brass key",  html: "la clé",                                                             gender: "f", x: 740, y: 896, scale: 1.05, wordClip: "w_cle",       phraseClip: "p_cle",       phraseText: "Une jolie clé dorée.",                        phraseEn: "A pretty golden key." },
        { id: "parapluie", word: "le parapluie", en: "the umbrella",   html: "le pa<span class='r-sound'>r</span>apl<span class='u-sound'>u</span>i<span class='silent'>e</span>", gender: "m", x: 868, y: 938, scale: 1.08, wordClip: "w_parapluie", phraseClip: "p_parapluie", phraseText: "Prends un parapluie s'il pleut !",            phraseEn: "Take an umbrella if it rains!" }
      ],
      quests: [
        {
          id: "s1", type: "give", targetObj: "lunettes",
          promptClip: "solange_q1", promptText: "Oh là là, où sont mes lunettes ? Tu les vois ?",
          promptEn: "Oh dear, where are my glasses? Do you see them?",
          hintClip: "solange_q1_hint", hintText: "Regarde sur l'étagère : les lunettes !",
          hintEn: "Look on the shelf: the glasses!",
          okClip: "solange_q1_ok", okText: "Ah, merci infiniment ! Je vois tout maintenant !",
          okEn: "Ah, thank you endlessly! I can see everything now!",
          pointAtStart: true
        },
        {
          id: "s2", type: "errand", fromLoc: "boulangerie", targetObj: "croissant",
          promptClip: "solange_q2", promptText: "J'ai un petit creux... Tu peux m'apporter un croissant de la boulangerie ?",
          promptEn: "I'm a little hungry… Could you bring me a croissant from the bakery?",
          hintClip: "solange_q2_hint", hintText: "Va à la boulangerie et prends un croissant !",
          hintEn: "Go to La Boulangerie (bottom bar) and tap a croissant, then come back!",
          okClip: "solange_q2_ok", okText: "Oh, un croissant tout frais de chez Colette ! Merci mille fois !",
          okEn: "Oh, a fresh croissant from Colette's! A thousand thanks!",
          pointAtStart: false
        },
        {
          id: "s3", type: "speak", cue: "liaison",
          promptClip: "solange_q3", promptText: "Répète après moi : C'est ici, les objets !",
          promptEn: "Repeat after me: 'C'est ici, les objets!' (Here they are, the objects!)",
          targetClip: "solange_q3_target", targetPhrase: "C'est ici, les objets !",
          targetEn: "Here they are, the objects!",
          targetHtml: "C'es<span class='liaison'>t</span>·ici, le<span class='liaison'>s</span>·obje<span class='silent'>ts</span> !",
          keywords: ["ici", "objets", "objet", "les"],
          retryClip: "solange_q3_retry", retryText: "Très proche ! Fais bien la liaison : c'est-t-ici, les-z-objets !",
          retryEn: "Very close! Link the sounds smoothly: 'c'est-t-ici, les-z-objets'!",
          okClip: "solange_q3_ok", okText: "Magnifique ! Quelle belle liaison ! Tu parles déjà comme ici !",
          okEn: "Magnificent! What a lovely liaison! You already sound like a local!"
        }
      ]
    }
  ]
};
