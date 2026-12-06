// Little Creatures v0.7: English and Czech (v0.8: the snow globe and the Snow Folk too). Everything the player reads (page buttons, wrist menu, messages, the books and the shelf)
// comes through here. The game's own ids and the English text stay in lib/creatures.js; Czech is looked up by id (or by the English
// page or theme name) and falls back to English if a line is missing. The choice is saved on the headset (localStorage lcLang).
const KEY = 'lcLang';
let lang = 'en'; try { if (localStorage.getItem(KEY) === 'cs') lang = 'cs'; } catch (e) {}
const subs = [];
export const getLang = () => lang;
export const isCs = () => lang === 'cs';
export function setLang(l) { lang = l === 'cs' ? 'cs' : 'en'; try { localStorage.setItem(KEY, lang); } catch (e) {} subs.forEach((f) => f(lang)); }
export const onLang = (f) => subs.push(f);

/* ---------- the page, the wrist menu and the messages ---------- */
const UI = {
  en: {
    mic: '1. Allow mic', micOn: 'Mic on', micBlocked: 'Mic blocked', micAllowed: 'Mic allowed', enterMR: '2. Enter MR',
    book: 'Book', closeBook: 'Close book', shelf: 'Shelf', shelfOf: (n) => 'Shelf: ' + n, closeShelf: 'Close shelf', shoo: 'Shoo!',
    showRoom: 'Show room', hideRoom: 'Hide room', shakeBtn: 'Shake the globe', langBtn: 'Language: English', langNext: 'Čeština',
    P: { shake: 'SHAKE', globe: 'THE GLOBE', book: 'BOOK', shelf: 'SHELF', shoo: 'SHOO!', mic: 'MIC', off: 'OFF', room: 'ROOM', shown: 'SHOWN', hidden: 'HIDDEN', hideBy: 'HIDE BY', scan: 'SCAN MESH', boxes: 'BOXES', exit: 'EXIT', lang: 'LANGUAGE', langName: 'ENGLISH', rescan: 'RESCAN', rescanSub: 'THE ROOM' },
    sens: ['LOW', 'MED', 'HIGH'],
    micBlockedHint: 'Mic blocked: use SHOO (or B / Y)', micOffHint: 'Mic off: allow it on the page first',
    preview: (xr) => 'Preview room: drag to look around. Stare at a creature and it runs off. ' + (xr ? 'On the Quest: allow the mic, then Enter MR.' : 'Open this link in the Quest browser for MR.'),
    reading: 'Reading your room… Creatures hide behind your real furniture. Make a loud noise and they all run for cover.',
    lookAround: 'Look around… (left wrist: menu)', setUpSpace: 'Set up your space in the Quest settings (Physical space) so they have more places to hide.',
    welcome: (n) => 'Welcome to ' + n + '. ', xmasHint: 'Elves are hiding in the presents… Shake a controller (or your hand) hard to shake the snow globe.',
    shook: 'Whoosh! The snow is flying and everyone has scattered. It will settle slowly…', lookBehind: 'Look behind the furniture…',
    onItsWay: (n) => n + ' is still on its way. Not long now.', noMR: 'Could not start MR: ',
    noScan: 'Your Quest has not shared a room scan, so they hide behind the furniture boxes from your space setup (that is fine). ',
    trainHint: 'Listen for a whistle… Little trains come out of tunnels in your walls (and hills on the sofa and tables). Point at one and pull the trigger.', bells: 'Bells! Look up…', present: 'A present landed! Something is stirring inside…', langSet: 'English it is.',
    caught: (n) => n + ' ✓ ticked off in your book!',
    rescanning: 'Opening Space Setup… Rescan the room (or move the boxes), then come back here. The creatures will use the new room.',
    noRescan: "The Quest won't start a rescan from inside MR (it allows it once per visit). Press EXIT, then Settings › Physical space › Space setup, rescan, and come back.",
    rescanned: 'Room updated.',
  },
  cs: {
    mic: '1. Povolit mikrofon', micOn: 'Mikrofon zapnutý', micBlocked: 'Mikrofon blokován', micAllowed: 'Mikrofon povolen', enterMR: '2. Spustit MR',
    book: 'Kniha', closeBook: 'Zavřít knihu', shelf: 'Police', shelfOf: (n) => 'Police: ' + n, closeShelf: 'Zavřít polici', shoo: 'Kšá!',
    showRoom: 'Ukázat pokoj', hideRoom: 'Skrýt pokoj', shakeBtn: 'Zatřes sněžítkem', langBtn: 'Jazyk: čeština', langNext: 'English',
    P: { shake: 'ZATŘES', globe: 'SNĚŽÍTKEM', book: 'KNIHA', shelf: 'POLICE', shoo: 'KŠÁ!', mic: 'MIKROFON', off: 'VYPNUTÝ', room: 'POKOJ', shown: 'VIDITELNÝ', hidden: 'SKRYTÝ', hideBy: 'ÚKRYT ZA', scan: 'SKEN', boxes: 'KVÁDRY', exit: 'KONEC', lang: 'JAZYK', langName: 'ČEŠTINA', rescan: 'NOVÝ SKEN', rescanSub: 'POKOJE' },
    sens: ['NÍZKÁ', 'STŘEDNÍ', 'VYSOKÁ'],
    micBlockedHint: 'Mikrofon blokován: použij KŠÁ! (nebo B / Y)', micOffHint: 'Mikrofon je vypnutý: nejdřív ho povol na stránce',
    preview: (xr) => 'Náhled pokoje: rozhlížej se tažením. Když se na stvoření zadíváš, uteče. ' + (xr ? 'Na Questu: povol mikrofon a pak spusť MR.' : 'Pro MR otevři tenhle odkaz v prohlížeči na Questu.'),
    reading: 'Načítám tvůj pokoj… Stvoření se schovávají za tvůj skutečný nábytek. Když uděláš hluk, všechna se rozutečou do úkrytu.',
    lookAround: 'Rozhlédni se… (levé zápěstí: menu)', setUpSpace: 'Nastav si prostor v nastavení Questu (Physical space), ať mají víc míst, kde se schovat.',
    welcome: (n) => 'Vítej ve světě „' + n + '“. ', xmasHint: 'Skřítci se schovávají v dárcích… Zatřes pořádně ovladačem (nebo rukou) a zatřeseš sněžítkem.',
    shook: 'Fíí! Sníh létá a všichni se rozutekli. Pomalu se to zase usadí…', lookBehind: 'Podívej se za nábytek…',
    onItsWay: (n) => n + ': tahle kniha je ještě na cestě. Už to nebude dlouho.', noMR: 'MR se nepodařilo spustit: ',
    noScan: 'Tvůj Quest nesdílí sken místnosti, takže se schovávají za kvádry nábytku z nastavení prostoru (to je v pořádku). ',
    trainHint: 'Poslouchej píšťalku… Z tunelů ve zdech (a z kopečků na gauči a na stolech) vyjíždějí vláčky. Namiř na jeden a zmáčkni spoušť.', bells: 'Rolničky! Podívej se nahoru…', present: 'Přistál dárek! Něco se v něm hýbe…', langSet: 'Tak česky!',
    caught: (n) => n + ' ✓ odškrtnuto v knize!',
    rescanning: 'Otevírám nastavení prostoru… Naskenuj pokoj znovu (nebo posuň kvádry) a pak se sem vrať. Stvoření budou používat nový pokoj.',
    noRescan: 'Quest teď nový sken z MR nespustí (jde to jen jednou za návštěvu). Zmáčkni KONEC, pak Nastavení › Physical space › Space setup, naskenuj a vrať se.',
    rescanned: 'Pokoj aktualizován.',
  },
};
export const ui = () => UI[lang];

/* ---------- the worlds, the pages and the rarities ---------- */
const THEME_CS = { fantasy: 'Kouzelný les', christmas: 'Vánoce', trains: 'Vláčky', forest: 'Opravdový les', yokai: 'Jókai', farm: 'Malá farma' };
const PAGE_CS = {
  Woodland: 'Lesní tvorové', Elves: 'Elfové', Dwarves: 'Trpaslíci', Gnomes: 'Gnómové', 'Wild things': 'Divoká stvoření',
  'Workshop Elves': 'Skřítci z dílny', 'St Nicholas Night': 'Mikulášský večer', 'The Reindeer': 'Sobi', 'Snow Folk': 'Sněžný lid', 'Steam Engines': 'Parní lokomotivy', 'Trams & Mountain Lines': 'Tramvaje a horské dráhy', Specials: 'Zvláštní vlaky', 'Real Forest': 'Opravdový les', Yokai: 'Jókai', 'Mini Farm': 'Malá farma',
};
const PAGE_TEXT_CS = {
  Woodland: 'První stvoření, která našla cestu do domu, a ta nejplašší.',
  Elves: 'Hbití a lehkonozí, přicházejí a odcházejí malými dvířky ve zdech.',
  Dwarves: 'Statný lid, který dbá na své řemeslo, a na své vousy.',
  Gnomes: 'Nejmenší z malého lidu, s největšími čepicemi.',
  'Wild things': 'Tvorové z hlubokého lesa, bez jakýchkoli způsobů.',
  'Real Forest': 'Obyčejná lesní zvířata. Žádné zatím nenašlo cestu dovnitř.',
  Yokai: 'Duchové a měňavci ze starého Japonska, stále na dlouhé cestě sem.',
  'Mini Farm': 'Maličká zvířátka z farmy. Prý si už balí věci.',
  'Workshop Elves': 'Pilní pomocníci, kteří vyskakují z dárků a zase do nich zalézají.',
  'The Reindeer': 'Malí, rychlí a mají rádi mrkev. Občas táhnou saně přes strop.',
  'Snow Folk': 'Ze sněhu, nebo skoro. Vycházejí, až když se sníh usadí.',
  'St Nicholas Night': 'V předvečer svatého Mikuláše přijde na návštěvu malý čert a anděl. Jeden řinčí řetězem, druhý za tebe řekne dobré slovo.',
  'Steam Engines': 'Malé lokomotivy, které vyjedou z jednoho tunelu a zajedou do druhého a cestou si pokládají koleje.',
  'Trams & Mountain Lines': 'Ještě se stavějí. Poslouchej, jestli neuslyšíš zvonek tramvaje.',
  Specials: 'Vzácné vlaky, které jezdí, když to nikdo nečeká.',
};
const RARITY_CS = { common: 'Běžné', uncommon: 'Neobvyklé', rare: 'Vzácné', legendary: 'Legendární' };

/* ---------- the creatures: name, where it hides, a line of lore ---------- */
const C = {
  mossling: ['Mechouš', 'Za gaučem', 'Plachá kulička mechu s ušima z lístků.'],
  bramble: ['Ostružinový troll', 'U knihoven a skříní', 'Malé růžky, mechové vlasy, voní po ostružinách.'],
  pixie: ['Jiskřivá víla', 'Vysoko, u polic a lamp', 'Jiskřička světla na vážčích křídlech.'],
  dewfairy: ['Rosná víla', 'Mezi pokojovými rostlinami'],
  dryad: ['Dryáda', 'Mezi pokojovými rostlinami', 'Drobný stromový duch v šatech z listí.'],
  elf_leaf: ['Listový elf', 'U rostlin a gauče', 'Nosí čepičku z bukového listí a broukává pokojovým květinám.'],
  elf_acorn: ['Žaludová elfka', 'Za gaučem', 'Nikdy bez šály, kterou jí upletla babička.'],
  elf_berry: ['Ostružinová elfka', 'U postele', 'Její plášť je obarvený ostružinami.'],
  elf_moth: ['Můří elf', 'U lamp a polic', 'Chodí za můrami od lampy k lampě.'],
  elf_star: ['Hvězdný elf', 'U lamp, vídán jen zřídka', 'Prý ho spatříš, jen když svítí hvězdy.'],
  dwarf_miner: ['Horník s lampou', 'U skříní a krabic', 'Prokopal se pod každou lištou v domě.'],
  dwarf_wood: ['Dřevorubec Kůrovous', 'U polic a rostlin', 'Štípe sirky na zimní oheň.'],
  dwarf_forager: ['Houbař', 'Mezi rostlinami', 'Zná každou houbu křestním jménem.'],
  dwarf_smith: ['Kovář od výhně', 'U skříní', 'Z ohnutých sponek kuje maličké podkovy.'],
  dwarf_lantern: ['Strážce lucerny', 'U lamp', 'Udržuje světlo v malých dvířkách.'],
  gnome_red: ['Gnóm Červenáček', 'U rostlin a gauče', 'Malý, zavalitý a na svou čepici náramně pyšný.'],
  gnome_sun: ['Gnóm Sluníčko', 'Mezi rostlinami', 'Trhá sedmikrásky každému, kdo chvíli posedí.'],
  gnome_moss: ['Gnómka Mechovka', 'U rostlin a postele', 'Na špičce čepce jí roste kvítek.'],
  gnome_shroom: ['Gnóm Muchomůrka', 'V tichých koutech', 'Když prší, schová se pod klobouk.'],
  gnome_night: ['Gnóm Noční čepička', 'U postele', 'Po setmění bloudí náměsíčně po domě.'],
  puffball: ['Skákavá pýchavka', 'Za gaučem', 'Pýchavka, která poskakuje sem a tam.'],
  hob: ['Kaštanový skřítek', 'U skříní a gauče', 'Jako kabát nosí ostnatou slupku kaštanu.'],
  barkling: ['Pařízek', 'Mezi rostlinami', 'Malý chodící pařez.'],
  moth: ['Lucernová můra', 'Kolem lamp · létá', 'Chlupatá můra s očky na křídlech.'],
  wisp: ['Bludička', 'Vznáší se nízko · létá', 'Vznášející se modrý plamínek.'],
  xelf_jingle: ['Skřítek Cinkálek', 'Pod stromečkem', 'Jeho rolničku uslyšíš dřív, než ho uvidíš.'],
  xelf_toy: ['Skřítek Hračkář', 'U skříní a krabic', 'Nikdy nemá daleko ke kladívku, ani k neplechu.'],
  xelf_ribbon: ['Skřítek Mašlička', 'Pod stromečkem', 'Zabalí cokoli, co dost dlouho sedí bez hnutí.'],
  xelf_cocoa: ['Skřítek Hrneček', 'Za gaučem', 'Je zimomřivý. Vždycky má po ruce hrnek kakaa.'],
  xelf_star: ['Skřítek Polárka', 'U světýlek na stromečku', 'Cestu domů hledá podle nejjasnější hvězdy.'],
  reindeer: ['Malý sob', 'Za gaučem', 'Vejde se do kapsy, ale mrkev vyčenichá na kilometr.'],
  reindeer_frost: ['Sob Jinovatka', 'U skříní', 'Kudy chodí, tam zůstávají ojíněné stopy kopýtek.'],
  sleigh: ['Santovy saně', 'Přes strop', 'Jednou za čas přeletí přes strop. Poslouchej rolničky.'],
  snowling: ['Sněhulínek', 'Tam, kde je nejvíc sněhu', 'Nikdo ho nepostavil, aspoň pokud víme. Objeví se všude, kde je nejvíc sněhu.'],
  frost_sprite: ['Mrazivá víla', 'Nahoře u světel · létá', 'V noci kreslí na okna mrazivé kapradí.'],
  snow_hare: ['Sněžný zajíc', 'U postele', 'Bílý jako závěje a pryč, sotva mrkneš.'],
  cert: ['Čert', 'V tmavých koutech, u skříní', 'Chodí s Mikulášem pátého prosince. Řinčí řetězem, ale je to jen naoko.'],
  angel: ['Anděl', 'Nahoře u světel · létá', 'Chodí s Mikulášem taky, aby za tebe řekl dobré slovo.'],
  loco_wren: ['Malý Střízlík', 'Tendrovka · dva malé vagonky', 'Do kopce mu dochází pára, ale nikdy nemá zpoždění.'],
  loco_coal: ['Uhlák', 'Nákladní lokomotiva · vozy s uhlím, služební vůz', 'Rachotí kolem s uhlím pro všechna kamna v domě.'],
  loco_crimson: ['Karmínový rychlík', 'Rychlíková lokomotiva · tři vagony', 'Nejrychlejší věc na podlaze. Mrkneš, a už je v dalším tunelu.'],
  loco_owl: ['Noční sova', 'Poštovní vlak · rozsvícená okna', 'Jeho okna září přes celý pokoj.'],
  loco_lark: ['Zlatý skřivan', 'Královský vlak · dva salonní vozy', 'Zlatý od nárazníku k nárazníku. Jezdí jen ve velmi zvláštní dny.'],
  tram: ['Malá tramvaj', 'Na každém rohu zazvoní'], rack: ['Horská ozubnicová lokomotiva', 'Vyleze, kde jiní kloužou'],
  funicular: ['Lanovka', 'Z podlahy až na gauč'], ghost_train: ['Strašidelný vlak', 'Jen po setmění'],
  bee: ['Čmelák', 'U rostlin'], robin: ['Červenka', 'Nahoře na policích'], squirrel: ['Veverka', 'Pod stoly'], hedgehog: ['Ježek', 'Za gaučem'],
  kodama: ['Kodama', 'U rostlin'], tanuki: ['Tanuki', 'Za gaučem'], kitsune: ['Kicune', 'U skříní'], kasa: ['Kasa-obake', 'Kdekoli se mu zlíbí'],
  chick: ['Kuřátko', 'Pod stoly'], piglet: ['Selátko', 'Za gaučem'], lamb: ['Jehňátko', 'U postele'], calf: ['Telátko', 'U skříní'],
};
const cs = (id, i) => lang === 'cs' && C[id] && C[id][i];
export const cName = (d) => cs(d.id, 0) || d.name;
export const cFav = (d) => cs(d.id, 1) || d.favText;
export const cBlurb = (d) => cs(d.id, 2) || d.blurb;
export const themeLabel = (th) => (lang === 'cs' && THEME_CS[th.id]) || th.name;
export const pageLabel = (name) => (lang === 'cs' && PAGE_CS[name]) || name;
export const pageText = (name, en) => (lang === 'cs' ? PAGE_TEXT_CS[name] : en) || en;
export const rarityLabel = (r, en) => (lang === 'cs' && RARITY_CS[r]) || en;

/* ---------- the books ---------- */
const BOOK = {
  en: {
    fantasy: { title: ['A Field Guide to the', 'Little', 'Creatures', 'of this House'],
      blurb: 'Being a true account of the small folk who share your home: where they hide, how rare they are, and how very shy.',
      endText: 'More are said to be on their way: bees and robins from the real wood, the yokai of old Japan, and the little beasts of the farm. Each has a book of its own on the shelf.' },
    christmas: { title: ['A Winter Almanack of the', 'Christmas', 'Creatures', 'who visit this House'],
      blurb: 'Being a true account of the small folk who come at Christmas: where they hide, how rare they are, and how they jingle.',
      endText: 'Listen for bells, and look up when you hear them. And if you shake the globe, everything settles again in time: the snow, and the little folk too.' },
    trains: { title: ["A Spotter's Book of the", 'Little', 'Trains', 'that run through this House'],
      blurb: 'Being a true account of the little engines that come and go through tunnels in your walls: what they pull, how rare they are, and how they toot.',
      endText: 'Trams and a little mountain railway are said to be on their way, and something that only runs after dark. Keep this book handy.' },
    found: (a, b) => `Found so far: ${a} of ${b}`, howTo: 'Swipe a page to turn it · poke a creature (or tap its line) to tick it off',
    notes: 'Notes', notesSub: 'Kept by the finder, for things seen and not yet written down.', finis: 'Finis',
    seen: (a, b) => `${a} of ${b} seen`, soon: 'coming soon', notYet: 'not yet found in these parts',
    over: 'turn over', back: 'turn back', close: 'Close the book', pageDefault: 'Creatures of this land, seen and not yet seen.', coming: 'coming',
  },
  cs: {
    fantasy: { title: ['Průvodce po', 'Malých', 'Stvořeních', 'tohoto domu'],
      blurb: 'Pravdivé vyprávění o malém lidu, který s tebou sdílí domov: kde se skrývá, jak je vzácný a jak náramně plachý.',
      endText: 'Prý jsou na cestě další: čmeláci a červenky z opravdového lesa, jókai ze starého Japonska a zvířátka z farmy. Každý svět má na polici svou knihu.' },
    christmas: { title: ['Zimní almanach', 'Vánočních', 'Stvoření', 'která navštěvují tento dům'],
      blurb: 'Pravdivé vyprávění o malém lidu, který přichází o Vánocích: kde se skrývá, jak je vzácný a jak cinká.',
      endText: 'Poslouchej rolničky, a když je uslyšíš, podívej se nahoru. A když zatřeseš sněžítkem, všechno se časem zase usadí: sníh i malý lid.' },
    trains: { title: ['Zápisník pozorovatele', 'Malých', 'Vláčků', 'které projíždějí tímto domem'],
      blurb: 'Pravdivé vyprávění o malých lokomotivách, které přijíždějí a odjíždějí tunely ve tvých zdech: co táhnou, jak jsou vzácné a jak houkají.',
      endText: 'Prý jsou na cestě tramvaje a malá horská železnice, a taky něco, co jezdí jen po setmění. Měj tuhle knihu po ruce.' },
    found: (a, b) => `Zatím nalezeno: ${a} z ${b}`, howTo: 'Stránku otočíš přejetím · stvoření odškrtneš šťouchnutím (nebo klepnutím na řádek)',
    notes: 'Poznámky', notesSub: 'Vede je nálezce, pro věci spatřené a dosud nezapsané.', finis: 'Konec',
    seen: (a, b) => `viděno ${a} z ${b}`, soon: 'již brzy', notYet: 'v těchto končinách zatím nespatřeno',
    over: 'otočit', back: 'zpět', close: 'Zavřít knihu', pageDefault: 'Stvoření této země, spatřená i nespatřená.', coming: 'brzy',
  },
};
export const bookText = () => BOOK[lang];

/* ---------- type: IM Fell for English; it has no Czech letters (č, ř, ů…), so Czech uses Cormorant, which has them ---------- */
export const fonts = () => lang === 'cs' ? { b: '"Cormorant Garamond", Georgia, serif', sc: '"Cormorant SC", Georgia, serif', k: 1.08 }
  : { b: 'Fell, Georgia, serif', sc: 'FellSC, Georgia, serif', k: 1 };
// a font string: size in px (scaled for Cormorant's smaller letters), 'b' or 'sc', italic
export const font = (px, kind = 'b', italic = false) => { const f = fonts(); return `${italic ? 'italic ' : ''}${kind === 'b' && lang === 'cs' ? '600 ' : ''}${Math.round(px * f.k)}px ${f[kind]}`; };
let czLoad = null;
export function loadCzechFonts() {
  if (czLoad) return czLoad;
  const F = 'https://cdn.jsdelivr.net/npm/@fontsource/', LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212',
    EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+2020';
  const list = [];
  for (const sub of ['latin', 'latin-ext']) {
    const r = sub === 'latin' ? LAT : EXT;
    list.push(['Cormorant Garamond', `cormorant-garamond/files/cormorant-garamond-${sub}-600-normal.woff2`, 'normal', r]);
    list.push(['Cormorant Garamond', `cormorant-garamond/files/cormorant-garamond-${sub}-600-italic.woff2`, 'italic', r]);
    list.push(['Cormorant SC', `cormorant-sc/files/cormorant-sc-${sub}-600-normal.woff2`, 'normal', r]);
  }
  czLoad = Promise.all(list.map(async ([fam, file, style, range]) => {
    try { const f = new FontFace(fam, `url(${F}${file})`, { style, weight: '600', unicodeRange: range }); await f.load(); document.fonts.add(f); return true; } catch (e) { return false; }
  })).then((ok) => ok.some(Boolean));
  return czLoad;
}

/* ---------- say it out loud (Czech only, when the headset has a Czech voice) ---------- */
export function czVoice() { try { return speechSynthesis.getVoices().find((v) => /^cs/i.test(v.lang)) || null; } catch (e) { return null; } }
export function sayCz(text, onStart, onEnd) {
  const v = czVoice(); if (!v || lang !== 'cs') return false;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.85; u.onend = onEnd; if (onStart) onStart(); speechSynthesis.speak(u); return true; } catch (e) { return false; }
}
