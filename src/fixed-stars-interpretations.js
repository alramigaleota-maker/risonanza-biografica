import astronomyCatalog from "./data/fixed-stars-astronomy.json";

export const INTERPRETATION_VERSION = "2.3.0";

export const SOURCES = {
  ptolemy: {
    author: "Claudio Tolomeo",
    work: "Tetrabiblos",
    period: "II secolo",
    reference: "Libro I, capitolo 9"
  },

  anonymous379: {
    author: "Anonimo del 379",
    work: "Trattato sulle stelle fisse",
    period: "379 d.C.",
    reference: "CCAG V.1, pp. 196-204"
  },

  robson: {
    author: "Vivian E. Robson",
    work: "The Fixed Stars and Constellations in Astrology",
    period: "1923",
    reference: "Catalogo e delineazioni delle singole stelle"
  },

  ebertin: {
    author: "Reinhold Ebertin / Georg Hoffmann",
    work: "Fixed Stars and Their Interpretation",
    period: "XX secolo",
    reference: "Delineazioni delle stelle fisse"
  },

  rigor: {
    author: "Joseph E. Rigor",
    work: "The Power of the Fixed Stars",
    period: "1979",
    reference: "Delineazioni delle singole stelle"
  },

  morse: {
    author: "Eric Morse",
    work: "The Living Stars",
    period: "1988",
    reference: "Delineazioni delle singole stelle"
  },

  secondaryRobson: {
    author: "Constellations of Words / repertori di controllo",
    work: "Schede di stelle fisse con attribuzione a Robson, Tolomeo ed Ebertin",
    period: "repertorio moderno",
    reference: "Usato per il controllo incrociato delle fonti storiche"
  }
};

export const NATAL_POINTS = [
  "Sun",
  "Moon",
  "Mercury",
  "Venus",
  "Mars",
  "Jupiter",
  "Saturn",
  "Uranus",
  "Neptune",
  "Pluto",
  "ASC",
  "MC"
];

export const INTERPRETATION_NOTICE =
  "Le interpretazioni appartengono alla tradizione astrologica e non costituiscono previsioni scientificamente validate. I riferimenti a eventi avversi, salute, incidenti o morte descrivono esclusivamente credenze storiche degli autori citati.";

function normalizeName(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const records = astronomyCatalog.stars.map(star => ({
  id: star.id,
  name: star.name,
  aliases: star.aliases || [],
  constellation: star.constellation,
  identifiers: star.identifiers,
  astronomy: star.astronomy,
  objectType: "star",

  planetaryNature: [],
  interpretations: [],
  historicalConfigurations: [],
  divergences: [],
  notes: [],
  sources: [],

  // Mantenuto soltanto per compatibilità con fixed-stars.js.
  // Il progetto non utilizza più interpretazioni diverse
  // a seconda del pianeta o dell'angolo congiunto.
  conjunctions: Object.fromEntries(
    NATAL_POINTS.map(point => [point, []])
  ),

  documentationStatus: "pending"
}));

const byName = new Map();
const byHIP = new Map();

for (const record of records) {
  for (const name of [record.name, ...record.aliases]) {
    const key = normalizeName(name);

    if (!byName.has(key)) {
      byName.set(key, []);
    }

    const matches = byName.get(key);

    if (!matches.includes(record)) {
      matches.push(record);
    }
  }

  if (Number.isFinite(record.identifiers?.hip)) {
    byHIP.set(record.identifiers.hip, record);
  }
}

export function findFixedStarInterpretation(name) {
  const matches = byName.get(normalizeName(name)) || [];
  return matches.length === 1 ? matches[0] : null;
}

export function findInterpretationByHIP(hip) {
  return byHIP.get(Number(hip)) || null;
}

function registerSource(record, source) {
  if (!record.sources.includes(source)) {
    record.sources.push(source);
  }

  if (record.documentationStatus === "pending") {
    record.documentationStatus = "partial";
  }
}

function addNature(name, source, planets, note = "") {
  const record = findFixedStarInterpretation(name);
  if (!record) return;

  record.planetaryNature.push({
    source,
    planets,
    note,
    evidence: "documented-source"
  });

  registerSource(record, source);
}

function addMeaning(
  name,
  source,
  favorable,
  unfavorable,
  context
) {
  const record = findFixedStarInterpretation(name);
  if (!record) return;

  record.interpretations.push({
    source,
    favorable: favorable || [],
    unfavorable: unfavorable || [],
    context: context || "",
    evidence: "documented-source"
  });

  registerSource(record, source);
}

function addNote(name, note) {
  const record = findFixedStarInterpretation(name);
  if (record && !record.notes.includes(note)) {
    record.notes.push(note);
  }
}

function addNatureAndMeaning(
  name,
  natureSource,
  planets,
  meaningSource,
  favorable,
  unfavorable,
  context,
  natureNote = ""
) {
  addNature(
    name,
    natureSource,
    planets,
    natureNote
  );

  addMeaning(
    name,
    meaningSource,
    favorable,
    unfavorable,
    context
  );
}

// ======================================================
// STELLE CON SIGNIFICATO GENERALE DOCUMENTATO
// ======================================================

addNatureAndMeaning(
  "Sirius",
  "ptolemy",
  ["Giove", "Marte"],
  "robson",
  [
    "Onore e notorietà",
    "Capacità di assumere responsabilità",
    "Passione e dedizione",
    "Possibilità di prosperità"
  ],
  [
    "Eccesso di ardore",
    "Risentimento",
    "Reazioni molto intense"
  ],
  "La tradizione presenta Sirio come una stella di grande intensità, capace di amplificare ambizione, ardore, fedeltà a una causa e desiderio di riconoscimento. Le qualità favorevoli richiedono misura, perché la stessa forza può diventare impazienza o conflittualità."
);

addNatureAndMeaning(
  "Canopus",
  "ptolemy",
  ["Saturno", "Giove"],
  "robson",
  [
    "Conoscenza ampia",
    "Attitudine allo studio e all'insegnamento",
    "Interesse per viaggi ed esplorazione",
    "Capacità di trasformare difficoltà in esperienza"
  ],
  [
    "Conservatorismo eccessivo",
    "Rigidità",
    "Tendenza a dipendere dal riconoscimento dell'autorità"
  ],
  "Canopo è collegata dalla tradizione a profondità di conoscenza, pietà, conservazione del sapere, viaggi e attività educative. È una stella che combina espansione e disciplina."
);

addNatureAndMeaning(
  "Arcturus",
  "ptolemy",
  ["Marte", "Giove"],
  "robson",
  [
    "Iniziativa",
    "Capacità di comando",
    "Reputazione",
    "Possibilità di avanzamento"
  ],
  [
    "Preoccupazioni prodotte dall'imprudenza",
    "Impulsività",
    "Rischio di compromettere i risultati ottenuti"
  ],
  "Arturo viene associata a dinamismo, impresa e capacità di avanzare attraverso decisione e iniziativa. Il lato problematico della tradizione riguarda soprattutto la precipitazione e l'eccesso di sicurezza."
);

addNatureAndMeaning(
  "Vega",
  "ptolemy",
  ["Venere", "Mercurio"],
  "robson",
  [
    "Talento artistico",
    "Intelligenza pratica",
    "Interesse musicale",
    "Capacità scientifica o tecnica"
  ],
  [
    "Eccessiva riservatezza",
    "Criticismo",
    "Difficoltà relazionali",
    "Riconoscimento non sempre stabile"
  ],
  "Vega unisce nella tradizione sensibilità estetica e capacità intellettuale. È favorevole a musica, arte, studio e applicazioni tecniche, ma può accentuare distacco e giudizio severo."
);

addNatureAndMeaning(
  "Capella",
  "ptolemy",
  ["Marte", "Mercurio"],
  "robson",
  [
    "Curiosità",
    "Amore per il sapere",
    "Interesse per le novità",
    "Possibilità di prestigio"
  ],
  [
    "Timorosità",
    "Mutevolezza",
    "Eccesso di loquacità",
    "Sensibilità alle critiche"
  ],
  "Capella è descritta come una stella fortemente curiosa e intellettuale. Stimola il desiderio di conoscere, sperimentare e aggiornarsi, ma può rendere inquieti o troppo reattivi alle opinioni altrui."
);

addNature(
  "Rigel",
  "ptolemy",
  ["Giove", "Saturno"],
  "Tolomeo e Lilly."
);

addNature(
  "Rigel",
  "ebertin",
  ["Giove", "Marte"],
  "Autori successivi accentuano la componente favorevole e dinamica."
);

addMeaning(
  "Rigel",
  "robson",
  [
    "Benevolenza",
    "Onore",
    "Prosperità",
    "Inventiva",
    "Attitudine tecnica o meccanica"
  ],
  [
    "Impulsività",
    "Azioni precipitose",
    "Conflitti generati dall'eccesso di audacia"
  ],
  "Rigel è generalmente considerata una delle stelle più costruttive di Orione. La tradizione le attribuisce successo, capacità inventiva e riconoscimento, con il rischio di un temperamento troppo impetuoso."
);

addNatureAndMeaning(
  "Procyon",
  "ptolemy",
  ["Mercurio", "Marte"],
  "robson",
  [
    "Attività",
    "Rapidità",
    "Capacità di elevarsi attraverso lo sforzo",
    "Abilità strategica"
  ],
  [
    "Impulsività",
    "Conflitti improvvisi",
    "Successi difficili da stabilizzare",
    "Tendenza alla scaltrezza eccessiva"
  ],
  "Procione rappresenta rapidità di azione e intelligenza combattiva. Può favorire avanzamenti ottenuti velocemente, ma la tradizione insiste sulla necessità di evitare precipitazione e condotte opportunistiche."
);

addNatureAndMeaning(
  "Betelgeuse",
  "anonymous379",
  ["Marte", "Mercurio"],
  "robson",
  [
    "Onori",
    "Avanzamento",
    "Prosperità",
    "Forza di iniziativa"
  ],
  [
    "Eccesso di combattività",
    "Instabilità del successo",
    "Azioni troppo ardite"
  ],
  "Betelgeuse è tradizionalmente collegata a riconoscimento, capacità di emergere e qualità marziali. Il tono generale è potente e ambizioso, ma richiede controllo della componente impulsiva."
);

addNature(
  "Achernar",
  "anonymous379",
  ["Giove", "Venere"]
);

addMeaning(
  "Achernar",
  "robson",
  [
    "Successo in incarichi pubblici",
    "Beneficenza",
    "Orientamento etico o spirituale",
    "Possibilità di assumere responsabilità"
  ],
  [
    "Idealismo eccessivo",
    "Dipendenza dall'approvazione di istituzioni o autorità"
  ],
  "Achernar è descritta come una stella favorevole alle funzioni pubbliche, alla beneficenza e alla dimensione religiosa o ideale. Autori successivi ne accentuano la capacità di sostenere riconoscimento e responsabilità."
);

addNatureAndMeaning(
  "Altair",
  "ptolemy",
  ["Marte", "Giove"],
  "robson",
  [
    "Coraggio",
    "Ambizione",
    "Generosità",
    "Capacità di comando",
    "Possibilità di guadagni improvvisi"
  ],
  [
    "Intransigenza",
    "Eccesso di sicurezza",
    "Successi poco durevoli",
    "Conflitti prodotti dall'ambizione"
  ],
  "Altair è una stella di iniziativa, coraggio e autonomia. Favorisce il desiderio di assumere un ruolo direttivo, ma la tradizione mette in guardia dalla rapidità con cui risultati e prestigio possono cambiare."
);

addNature(
  "Aldebaran",
  "ptolemy",
  ["Marte"]
);

addNature(
  "Aldebaran",
  "anonymous379",
  ["Marte", "Venere"]
);

addMeaning(
  "Aldebaran",
  "robson",
  [
    "Intelligenza",
    "Eloquenza",
    "Coraggio",
    "Integrità",
    "Popolarità",
    "Capacità di assumere responsabilità"
  ],
  [
    "Aggressività",
    "Rischio di perdere una posizione conquistata",
    "Successo non sempre duraturo"
  ],
  "Aldebaran, una delle quattro stelle reali della tradizione, è associata a iniziativa, comando e riconoscimento. La reputazione positiva è condizionata alla capacità di mantenere coerenza e autocontrollo."
);

addNatureAndMeaning(
  "Antares",
  "ptolemy",
  ["Marte", "Giove"],
  "robson",
  [
    "Coraggio",
    "Ambizione",
    "Energia",
    "Capacità di avanzamento"
  ],
  [
    "Ostinazione",
    "Impulsività",
    "Autodanneggiamento attraverso eccessi",
    "Risultati difficili da stabilizzare"
  ],
  "Antares è una stella potente e fortemente marziale. La tradizione le attribuisce audacia e capacità di competere, ma sottolinea il rischio che l'ostinazione finisca per compromettere quanto conquistato."
);

addNature(
  "Spica",
  "ptolemy",
  ["Venere", "Marte"],
  "Prevalenza venusiana secondo la tradizione tolemaica."
);

addNature(
  "Spica",
  "anonymous379",
  ["Venere", "Mercurio"]
);

addMeaning(
  "Spica",
  "robson",
  [
    "Fortuna",
    "Talento",
    "Riconoscimento",
    "Prosperità",
    "Avanzamento oltre le aspettative"
  ],
  [
    "Eccesso di fiducia nei propri vantaggi",
    "Dipendenza dal riconoscimento esterno"
  ],
  "Spica è una delle stelle tradizionalmente più favorevoli. Viene collegata a talento, protezione, capacità creative e intellettuali, avanzamento e circostanze che possono aprire possibilità superiori alle attese."
);

addNatureAndMeaning(
  "Pollux",
  "ptolemy",
  ["Marte"],
  "robson",
  [
    "Coraggio",
    "Spirito combattivo",
    "Audacia",
    "Prontezza"
  ],
  [
    "Avventatezza",
    "Durezza",
    "Conflittualità",
    "Eccesso di aggressività"
  ],
  "Polluce esprime nella tradizione un carattere marziale, coraggioso e competitivo. La sua energia può diventare produttiva quando disciplinata, ma può anche trasformarsi in temerarietà."
);

addNatureAndMeaning(
  "Fomalhaut",
  "anonymous379",
  ["Venere", "Mercurio"],
  "robson",
  [
    "Idealismo",
    "Immaginazione",
    "Aspirazioni elevate",
    "Orientamento spirituale o umanitario"
  ],
  [
    "Idealismo non realistico",
    "Disillusione",
    "Uso distorto di una forte influenza personale"
  ],
  "Fomalhaut è una delle stelle reali della tradizione ed è spesso associata alla capacità di elevare un ideale oltre l'interesse puramente materiale. Il suo lato problematico emerge quando l'ideale perde integrità o proporzione."
);

addNatureAndMeaning(
  "Deneb",
  "anonymous379",
  ["Venere", "Mercurio"],
  "robson",
  [
    "Intelligenza",
    "Apprendimento rapido",
    "Ingegno",
    "Attitudine artistica e scientifica"
  ],
  [
    "Tendenza a valutare il sapere soltanto per il vantaggio che produce"
  ],
  "Deneb è collegata a intelligenza pronta e facilità di apprendimento. Ebertin aggiunge una particolare affinità con attività artistiche e scientifiche orientate a risultati concreti."
);

addNature(
  "Regulus",
  "ptolemy",
  ["Marte", "Giove"]
);

addNature(
  "Regulus",
  "anonymous379",
  ["Giove", "Marte"]
);

addMeaning(
  "Regulus",
  "robson",
  [
    "Autorità",
    "Leadership",
    "Prestigio",
    "Influenza",
    "Possibilità di onori e prosperità"
  ],
  [
    "Orgoglio",
    "Conflitti legati al potere",
    "Caduta di prestigio quando l'ambizione perde misura"
  ],
  "Regolo è una stella reale legata a comando, ambizione e visibilità. La tradizione insiste sull'enorme potenziale di avanzamento ma anche sul rischio che orgoglio, vendetta o abuso dell'autorità rovescino la posizione conquistata."
);

addNature(
  "Castor",
  "ptolemy",
  ["Mercurio"]
);

addNature(
  "Castor",
  "anonymous379",
  ["Giove", "Mercurio"]
);

addMeaning(
  "Castor",
  "robson",
  [
    "Intelligenza acuta",
    "Capacità di comunicare",
    "Successo in attività intellettuali o giuridiche",
    "Versatilità"
  ],
  [
    "Instabilità della reputazione",
    "Critiche",
    "Alternanza tra notorietà e perdita di favore"
  ],
  "Castore viene collegata a brillantezza mentale, parola, scrittura e capacità di adattamento. Nelle fonti tradizionali il talento può produrre notorietà, ma non sempre una fama stabile."
);

addNatureAndMeaning(
  "Bellatrix",
  "anonymous379",
  ["Marte", "Mercurio"],
  "robson",
  [
    "Capacità strategica",
    "Onori",
    "Riconoscimento",
    "Attitudine tecnica"
  ],
  [
    "Discredito improvviso",
    "Eccesso di competitività",
    "Instabilità nelle decisioni"
  ],
  "Bellatrix combina intelligenza e combattività. Le fonti la associano a capacità di ottenere distinzione civile o militare, ma anche alla possibilità che decisioni brusche o contraddittorie danneggino la reputazione."
);

addNatureAndMeaning(
  "Baten Kaitos",
  "robson",
  ["Saturno"],
  "robson",
  [
    "Capacità di sopravvivere a situazioni difficili",
    "Possibilità di salvataggio",
    "Adattamento a cambiamenti imposti"
  ],
  [
    "Costrizioni",
    "Spostamenti non desiderati",
    "Cadute o incidenti secondo la tradizione storica"
  ],
  "Baten Kaitos viene associata a circostanze che obbligano a cambiare direzione. La stessa tradizione che parla di costrizione e difficoltà include però il tema del salvataggio e della capacità di uscire da condizioni avverse."
);

addNatureAndMeaning(
  "Hamal",
  "robson",
  ["Marte", "Saturno"],
  "robson",
  [
    "Determinazione",
    "Forza",
    "Capacità di affrontare situazioni dure"
  ],
  [
    "Aggressività",
    "Brutalità",
    "Eccesso di durezza",
    "Condotte distruttive"
  ],
  "Hamal possiede una reputazione tradizionalmente severa. Il nucleo simbolico è una forza marziale molto concentrata, che può diventare capacità di resistere oppure, se esasperata, aggressività."
);

addNatureAndMeaning(
  "Mirach",
  "robson",
  ["Venere"],
  "robson",
  [
    "Gentilezza",
    "Affettività",
    "Bellezza",
    "Benevolenza",
    "Capacità di conciliazione",
    "Fortuna nelle relazioni"
  ],
  [
    "Eccessiva dipendenza dall'armonia",
    "Idealizzazione affettiva"
  ],
  "Mirach è tradizionalmente una stella venusiana, legata a sensibilità, amore, capacità di perdonare e disposizione a risolvere le difficoltà con gentilezza."
);

addNatureAndMeaning(
  "Alpheratz",
  "anonymous379",
  ["Marte", "Mercurio"],
  "robson",
  [
    "Indipendenza",
    "Libertà",
    "Acume",
    "Onore",
    "Prosperità"
  ],
  [
    "Impazienza verso vincoli e limitazioni",
    "Eccessiva indipendenza"
  ],
  "Alpheratz viene collegata a autonomia, bisogno di libertà e intelligenza pronta. La sua espressione favorevole combina indipendenza e capacità di ottenere riconoscimento."
);

addNatureAndMeaning(
  "Rasalhague",
  "ptolemy",
  ["Saturno", "Venere"],
  "robson",
  [
    "Intensità di interessi",
    "Capacità di approfondimento",
    "Attrazione verso argomenti complessi o non convenzionali"
  ],
  [
    "Eccessi",
    "Complicazioni relazionali",
    "Tendenze autodistruttive secondo la tradizione storica"
  ],
  "Rasalhague ha una tradizione ambivalente. La sua profondità e intensità possono indirizzarsi verso ricerca e conoscenza, mentre le fonti più antiche ne sottolineano soprattutto eccessi e complicazioni."
);

addNatureAndMeaning(
  "Almach",
  "robson",
  ["Venere"],
  "robson",
  [
    "Talento artistico",
    "Onore",
    "Eminenza",
    "Gusto estetico"
  ],
  [
    "Ricerca eccessiva di approvazione o prestigio"
  ],
  "Almach possiede una delineazione breve ma chiaramente favorevole: è una stella venusiana collegata ad arte, distinzione e riconoscimento."
);

addNatureAndMeaning(
  "Algol",
  "anonymous379",
  ["Giove", "Saturno"],
  "robson",
  [
    "Grande intensità",
    "Tenacia",
    "Capacità di affrontare situazioni estreme"
  ],
  [
    "Violenza",
    "Perdita di controllo",
    "Estremismo",
    "Distruttività"
  ],
  "Algol possiede una delle reputazioni più severe della tradizione astrologica. In un uso moderno prudente è più corretto leggerla come simbolo di intensità estrema, potenti reazioni emotive e necessità di controllo, senza trasformare le immagini antiche in predizioni letterali."
);

addNatureAndMeaning(
  "Denebola",
  "anonymous379",
  ["Saturno", "Venere"],
  "robson",
  [
    "Possibilità di avanzamento",
    "Guadagno",
    "Capacità di ottenere risultati nonostante difficoltà"
  ],
  [
    "Imprudenza",
    "Ansietà",
    "Instabilità dei vantaggi ottenuti",
    "Rischio reputazionale"
  ],
  "Denebola viene descritta come una stella che può portare vantaggi insieme a inquietudine. Il punto critico della tradizione è l'imprudenza personale, capace di rendere instabili risultati altrimenti favorevoli."
);

addNatureAndMeaning(
  "Scheat",
  "ptolemy",
  ["Marte", "Mercurio"],
  "robson",
  [
    "Pensiero indipendente",
    "Intensità mentale",
    "Capacità di affrontare temi difficili"
  ],
  [
    "Pessimismo",
    "Impulsività",
    "Rischio di situazioni destabilizzanti"
  ],
  "Scheat possiede una reputazione tradizionale molto difficile. Separando la simbologia storica dalle predizioni letterali, il suo nucleo può essere descritto come intensa attività mentale, indipendenza e necessità di evitare comportamenti estremi."
);

addNatureAndMeaning(
  "Markab",
  "ptolemy",
  ["Marte", "Mercurio"],
  "robson",
  [
    "Mente rapida",
    "Capacità di parola",
    "Attitudine alla scrittura",
    "Diplomazia"
  ],
  [
    "Testardaggine",
    "Impulsività",
    "Ambizioni frustrate",
    "Critiche e conflitti"
  ],
  "Markab combina azione e pensiero. È associata a capacità comunicativa, decisione e strategia, ma anche a precipitazione e difficoltà nel correggere una posizione una volta assunta."
);

addNatureAndMeaning(
  "Menkar",
  "ptolemy",
  ["Saturno"],
  "robson",
  [
    "Resistenza",
    "Serietà",
    "Capacità di sopportare periodi impegnativi"
  ],
  [
    "Pesantezza",
    "Perdite",
    "Senso di limitazione",
    "Tendenza a vivere le difficoltà in modo fatalistico"
  ],
  "Menkar è tradizionalmente saturnina e presenta una delineazione severa. In termini generali rappresenta situazioni che richiedono resistenza, realismo e capacità di affrontare limitazioni."
);

addNatureAndMeaning(
  "Zosma",
  "anonymous379",
  ["Saturno", "Venere"],
  "robson",
  [
    "Capacità di comprendere condizioni difficili",
    "Sensibilità verso debolezze e vulnerabilità"
  ],
  [
    "Melanconia",
    "Egotismo",
    "Tendenza all'autocommiserazione",
    "Scarsa misura nei desideri"
  ],
  "Zosma è una stella dalla tradizione prevalentemente problematica. Il tema centrale è la vulnerabilità: può manifestarsi come sensibilità per chi soffre oppure come ripiegamento eccessivo sui propri problemi."
);

addNatureAndMeaning(
  "Zubeneschamali",
  "ptolemy",
  ["Giove", "Mercurio"],
  "robson",
  [
    "Buona fortuna",
    "Avanzamento",
    "Capacità di superare difficoltà",
    "Intelligenza pratica"
  ],
  [
    "Eccessiva sicurezza nella propria fortuna"
  ],
  "Zubeneschamali è tradizionalmente la componente più favorevole della Bilancia. È associata a opportunità, avanzamento e capacità di trasformare una difficoltà iniziale in un risultato positivo."
);

addNatureAndMeaning(
  "Lesath",
  "robson",
  ["Mercurio", "Marte"],
  "robson",
  [
    "Prontezza",
    "Capacità di reagire rapidamente",
    "Determinazione"
  ],
  [
    "Malevolenza",
    "Disperazione",
    "Impulsività pericolosa",
    "Eccesso di aggressività"
  ],
  "Lesath ha una tradizione marziale e penetrante. Simbolicamente rappresenta reazioni rapide e acute; la componente problematica emerge quando velocità e intensità non sono disciplinate."
);

addNatureAndMeaning(
  "Sheratan",
  "robson",
  ["Marte", "Saturno"],
  "robson",
  [
    "Coraggio",
    "Decisione",
    "Capacità di affrontare situazioni rischiose"
  ],
  [
    "Impulsività",
    "Azioni avventate",
    "Conflittualità",
    "Distruttività"
  ],
  "Sheratan è una stella fortemente energica, ma le fonti insistono sulla necessità di controllare precipitazione e temerarietà."
);

addNatureAndMeaning(
  "Zubenelgenubi",
  "ptolemy",
  ["Saturno", "Marte"],
  "robson",
  [
    "Capacità critica",
    "Realismo",
    "Tenacia nelle controversie"
  ],
  [
    "Conflitti",
    "Accuse ingiuste",
    "Perdite",
    "Rischio di compromettere la reputazione"
  ],
  "Zubenelgenubi rappresenta il piatto meridionale della Bilancia e possiede una tradizione più severa della sua controparte settentrionale. Viene collegata a prove, controversie e necessità di equilibrio nelle decisioni."
);

addNatureAndMeaning(
  "Vindemiatrix",
  "robson",
  ["Saturno", "Mercurio"],
  "robson",
  [
    "Concentrazione",
    "Pensiero analitico",
    "Capacità di individuare errori"
  ],
  [
    "Criticismo",
    "Pessimismo",
    "Controversie",
    "Delusioni"
  ],
  "Vindemiatrix combina severità e mente analitica. Può favorire attenzione ai dettagli e capacità critica, ma le fonti tradizionali la collegano a una visione troppo negativa o polemica."
);

addNatureAndMeaning(
  "Deneb Algedi",
  "ptolemy",
  ["Saturno", "Giove"],
  "robson",
  [
    "Autorità",
    "Senso della legge",
    "Responsabilità",
    "Possibilità di prestigio"
  ],
  [
    "Conflitto tra dovere e interesse personale",
    "Instabilità del prestigio",
    "Fiducia mal riposta"
  ],
  "Deneb Algedi unisce Saturno e Giove e viene collegata al rapporto fra autorità, legge, responsabilità e conseguenze delle decisioni."
);
addNatureAndMeaning(
  "Algenib",
  "robson",
  ["Marte", "Mercurio"],
  "robson",
  [
    "Mente penetrante",
    "Volontà",
    "Capacità oratoria",
    "Determinazione"
  ],
  [
    "Conflittualità",
    "Discredito",
    "Azioni troppo impulsive"
  ],
  "Algenib è associata a parola incisiva, determinazione e capacità di sostenere le proprie idee. L'energia Marte-Mercurio richiede però controllo della polemica e dell'impulsività."
);

addNatureAndMeaning(
  "Alcyone",
  "robson",
  ["Luna", "Marte"],
  "robson",
  [
    "Affettività intensa",
    "Desiderio di emergere",
    "Forte sensibilità"
  ],
  [
    "Tendenza a vivere le esperienze in modo estremo",
    "Reattività emotiva",
    "Tradizionale associazione a difficoltà della vista"
  ],
  "Alcyone è la principale delle Pleiadi e possiede una tradizione intensa e ambivalente. Il database conserva soltanto ciò che riguarda specificamente Alcyone, senza trasferirle automaticamente ogni interpretazione collettiva delle Pleiadi."
);

addNatureAndMeaning(
  "Algorab",
  "robson",
  ["Marte", "Saturno"],
  "robson",
  [
    "Capacità di operare in contesti difficili",
    "Pragmatismo duro"
  ],
  [
    "Distruttività",
    "Cinismo",
    "Malevolenza",
    "Tendenza alla falsità"
  ],
  "Algorab possiede una reputazione tradizionalmente negativa. È collegata a un modo duro e talvolta opportunistico di reagire alle circostanze."
);

addNatureAndMeaning(
  "Acrux",
  "robson",
  ["Giove"],
  "robson",
  [
    "Senso della giustizia",
    "Interesse per studio e conoscenza",
    "Religiosità o ricerca spirituale",
    "Interesse per simbolismo, ritualità e mistero"
  ],
  [
    "Dogmatismo",
    "Eccesso di zelo",
    "Idealizzazione di principi o istituzioni"
  ],
  "Acrux, la stella principale della Croce del Sud, è tradizionalmente gioviana. Viene associata a giustizia, cerimonia, religiosità, studio e interesse per discipline simboliche o esoteriche."
);

addNature(
  "Acubens",
  "robson",
  ["Saturno", "Mercurio"]
);

addNature(
  "Acubens",
  "ebertin",
  ["Marte", "Saturno"],
  "Ebertin accentua la componente marziale e instabile."
);

addMeaning(
  "Acubens",
  "morse",
  [
    "Intelligenza applicata",
    "Capacità di affrontare problemi complessi",
    "Perseveranza",
    "Possibilità di riconoscimento attraverso competenza"
  ],
  [
    "Tensione nervosa",
    "Atteggiamento difensivo",
    "Durezza o aggressività sotto pressione"
  ],
  "Acubens presenta interpretazioni divergenti. La tradizione più severa insiste su Saturno-Mercurio e su comportamenti problematici; letture moderne sottolineano invece acutezza mentale e capacità di risolvere problemi quando si è sottoposti a pressione."
);

addNatureAndMeaning(
  "Adhafera",
  "robson",
  ["Saturno", "Mercurio"],
  "robson",
  [
    "Decisione",
    "Capacità organizzativa se disciplinata"
  ],
  [
    "Turbulenza",
    "Inganno",
    "Impulsività",
    "Condotte distruttive"
  ],
  "Adhafera ha una reputazione tradizionalmente difficile. Il suo simbolismo è legato a mente strategica e intensità, ma le fonti insistono soprattutto sui rischi prodotti da disordine, falsità e aggressività."
);

addNatureAndMeaning(
  "Alhena",
  "ptolemy",
  ["Mercurio", "Venere"],
  "robson",
  [
    "Talento artistico",
    "Raffinatezza",
    "Affabilità",
    "Intelligenza rapida",
    "Capacità di mediazione"
  ],
  [
    "Ricerca eccessiva di comodità",
    "Idealizzazione estetica"
  ],
  "Alhena è una stella prevalentemente favorevole. Arte, parola, diplomazia e capacità di trovare soluzioni pacifiche costituiscono il nucleo comune delle delineazioni consultate."
);

addNatureAndMeaning(
  "Acrab",
  "ptolemy",
  ["Marte", "Saturno"],
  "robson",
  [
    "Determinazione",
    "Capacità di lottare dopo difficoltà",
    "Possibilità di avanzamento ottenuto con sforzo"
  ],
  [
    "Durezza",
    "Malevolenza",
    "Violenza",
    "Successi instabili"
  ],
  "Acrab, nella testa dello Scorpione, possiede una tradizione Marte-Saturno. È una combinazione intensa che può esprimere resistenza e capacità combattiva oppure, nel lato problematico, durezza e distruttività."
);

addNatureAndMeaning(
  "Mizar",
  "rigor",
  ["Venere"],
  "rigor",
  [
    "Ambizione",
    "Creatività",
    "Inclinazioni artistiche",
    "Capacità di coinvolgere gruppi o pubblico"
  ],
  [
    "Controversie",
    "Disarmonia",
    "Coinvolgimento in situazioni collettive conflittuali"
  ],
  "Mizar è descritta in fonti moderne come una stella creativa e ambiziosa, con capacità di operare su temi che coinvolgono molte persone, ma anche con una marcata componente controversa."
);

addNatureAndMeaning(
  "Polaris",
  "robson",
  ["Saturno", "Venere"],
  "robson",
  [
    "Capacità di orientamento",
    "Perseveranza",
    "Vocazione a indicare una direzione agli altri"
  ],
  [
    "Ritardi",
    "Difficoltà persistenti",
    "Perdite o frustrazioni nella tradizione più antica"
  ],
  "Polaris possiede una forte ambivalenza interpretativa: Robson conserva una tradizione severa Saturno-Venere, mentre interpretazioni successive sviluppano il simbolismo evidente della Stella Polare come guida, orientamento e capacità di mantenere una rotta."
);

addNatureAndMeaning(
  "Dubhe",
  "rigor",
  ["Marte", "Venere"],
  "rigor",
  [
    "Fiducia",
    "Audacia",
    "Pazienza",
    "Idealismo",
    "Capacità di prevedere sviluppi"
  ],
  [
    "Arroganza",
    "Sospettosità",
    "Inquietudine",
    "Eccessiva acquisitività"
  ],
  "Dubhe è collegata a forza personale e capacità di orientare o indirizzare. Le fonti moderne vi leggono anche una certa capacità anticipatoria, accompagnata però dal rischio di eccessiva sicurezza."
);

// Diphda è Beta Ceti, tradizionalmente Deneb Kaitos.
// Non va confusa con Baten Kaitos, Zeta Ceti.
addNatureAndMeaning(
  "Diphda",
  "robson",
  ["Saturno"],
  "robson",
  [
    "Resistenza",
    "Capacità di adattarsi a cambiamenti drastici"
  ],
  [
    "Tendenza all'autosabotaggio",
    "Costrizioni",
    "Perdite",
    "Cambiamenti non desiderati"
  ],
  "Diphda, o Deneb Kaitos, possiede una tradizione saturnina. Le fonti la collegano a difficoltà che obbligano a riorganizzare la propria posizione e a evitare reazioni autodistruttive."
);

addNote(
  "Diphda",
  "Diphda corrisponde a Beta Ceti ed è tradizionalmente chiamata anche Deneb Kaitos. Non è Baten Kaitos, che nel catalogo è Zeta Ceti."
);

// ======================================================
// NATURE PLANETARIE DOCUMENTATE SENZA SIGNIFICATO
// INDIVIDUALE SUFFICIENTEMENTE VERIFICATO
// ======================================================

addNature(
  "Alnilam",
  "anonymous379",
  ["Giove", "Saturno"]
);

addNature(
  "Alphecca",
  "anonymous379",
  ["Venere", "Mercurio"]
);

addNature(
  "Alphard",
  "anonymous379",
  ["Saturno", "Venere"]
);

addNature(
  "Zosma",
  "anonymous379",
  ["Saturno", "Venere"]
);

addNature(
  "Achernar",
  "anonymous379",
  ["Giove", "Venere"]
);

// ======================================================
// NOTE DI IDENTIFICAZIONE
// ======================================================

addNote(
  "Sterope",
  "Il catalogo identifica questa voce con 21 Tauri, HIP 17579. Il nome storico può riferirsi anche alla coppia formata da 21 e 22 Tauri."
);

addNote(
  "Gienah",
  "Identificata con Gamma Corvi, HIP 59803. Da non confondere con Epsilon Cygni."
);

addNote(
  "Navi",
  "Identificata con Gamma Cassiopeiae, HIP 4427."
);

addNote(
  "Alcyone",
  "Le interpretazioni collettive delle Pleiadi non vengono automaticamente attribuite alla singola stella."
);

addNote(
  "Prima Hyadum",
  "Identificata con Gamma Tauri, HIP 20205."
);

addNote(
  "Baten Kaitos",
  "Identificata con Zeta Ceti, HIP 8645. Non va confusa con Diphda/Deneb Kaitos, Beta Ceti."
);

addNote(
  "Labrum",
  "Identificata con Delta Crateris, HIP 55282."
);

// ======================================================
// DIVERGENZE AUTOMATICHE TRA NATURE PLANETARIE
// ======================================================

const MAJOR_PROFILES = {
  Regulus: {
    favorable: [
      "Leadership, coraggio, generosità e capacità di assumere responsabilità",
      "Possibilità di riconoscimento, autorità e avanzamento sociale"
    ],
    unfavorable: [
      "Ambizione e orgoglio possono diventare conflittuali",
      "La tradizione insiste sulla precarietà degli onori quando il resto del tema è sfavorevole"
    ],
    context:
      "Stella reale. Robson la descrive come intensamente orientata a potere, comando e prestigio; Ebertin ne sottolinea anche nobiltà d'animo, franchezza e forza di carattere."
  },

  Spica: {
    favorable: [
      "Successo, reputazione, capacità artistiche e scientifiche",
      "Facilità nel ricevere appoggi, incarichi o riconoscimenti"
    ],
    unfavorable: [
      "Possibile eccesso di sicurezza o opportunismo se il contesto complessivo è disarmonico"
    ],
    context:
      "Tradizionalmente una delle stelle più fortunate: unisce talento, gusto, intelligenza e possibilità di avanzamento, con forte enfasi sugli esiti pubblici quando è angolare."
  },

  Antares: {
    favorable: [
      "Coraggio, prontezza mentale, capacità strategica e forza competitiva",
      "Possibilità di prestigio in contesti che richiedono decisione e resistenza"
    ],
    unfavorable: [
      "Temerarietà, conflittualità, ostinazione e tendenza ad andare oltre il limite",
      "La tradizione associa le configurazioni difficili a incidenti, scontri e bruschi rovesci"
    ],
    context:
      "Stella reale di marcata natura marziale. La lettura moderna di Ebertin accentua combattività e strategia, mentre Robson insiste sui rischi dell'eccesso e dell'ostinazione."
  },

  Aldebaran: {
    favorable: [
      "Energia, perseveranza, eloquenza, integrità e capacità di comando",
      "Possibilità di onori, responsabilità e successo attraverso iniziativa personale"
    ],
    unfavorable: [
      "Aggressività, controversie e rischio di perdere ciò che si è conquistato",
      "Gli autori tradizionali associano le configurazioni difficili a conflitto e pericolo"
    ],
    context:
      "Stella reale dell'occhio del Toro. La tradizione combina fermezza e riconoscimento con il tema ricorrente della responsabilità nell'uso del potere."
  },

  Sirius: {
    favorable: [
      "Ambizione produttiva, lealtà, capacità organizzativa e successo professionale",
      "Possibilità di reputazione, protezioni influenti e prosperità"
    ],
    unfavorable: [
      "Impazienza, orgoglio e reazioni eccessive quando l'energia non è ben canalizzata"
    ],
    context:
      "Robson collega Sirius a onore, fama, ricchezza, ardore e funzione di custodia; Ebertin sottolinea l'ascesa favorita da buoni legami con Sole, Marte, Giove e MC."
  },

  Fomalhaut: {
    favorable: [
      "Immaginazione, idealismo, sensibilità artistica o spirituale",
      "Possibilità di fama e riconoscimento quando l'orientamento etico è coerente"
    ],
    unfavorable: [
      "Idealizzazione, segretezza o dispersione possono trasformare il potenziale in delusione"
    ],
    context:
      "Stella reale dal carattere variabile. La tradizione le attribuisce un forte potenziale creativo e spirituale, ma insiste sulla qualità delle motivazioni e del contesto generale."
  },

  Vega: {
    favorable: [
      "Talento artistico, musicale o scientifico, raffinatezza e capacità di attrarre attenzione",
      "Possibilità di ricchezza o fama in configurazioni favorevoli"
    ],
    unfavorable: [
      "Vanità, eccessi, instabilità del prestigio o dispersione dei talenti"
    ],
    context:
      "Robson la lega a idealità, raffinatezza e mutevolezza; Ebertin evidenzia musica, recitazione, vita pubblica e possibili successi quando è ben sostenuta."
  },

  Arcturus: {
    favorable: [
      "Autodeterminazione, intraprendenza, capacità amministrativa e successo professionale",
      "Possibilità di reputazione, guadagni e responsabilità"
    ],
    unfavorable: [
      "Combattività, eccesso di sicurezza e controversie possono ostacolare risultati altrimenti solidi"
    ],
    context:
      "Tradizionalmente associata a ricchezza, onori e iniziativa. Ebertin sintetizza il tema come forza usata per ristabilire o imporre giustizia."
  },

  Rigel: {
    favorable: [
      "Benevolenza, inventiva, capacità tecnica o meccanica",
      "Rapida ascesa, onori e successo quando la volontà è disciplinata"
    ],
    unfavorable: [
      "Imprudenza e difficoltà nel mantenere la posizione raggiunta"
    ],
    context:
      "Robson riporta una tradizione molto favorevole; Ebertin osserva che la forte spinta al successo richiede continuità e cautela per evitare rovesci."
  },

  Betelgeuse: {
    favorable: [
      "Capacità di comando, inventiva, ingegno e riconoscimento",
      "Fortuna e avanzamento in contesti competitivi o tecnici"
    ],
    unfavorable: [
      "Conflittualità, ansia, impulsività e rischio di rovesci se la forza viene usata male"
    ],
    context:
      "La tradizione combina onori di tipo marziale con inventiva e notorietà. Le fonti moderne sottolineano la necessità di contenere l'impulsività."
  },

  Capella: {
    favorable: [
      "Curiosità, amore per lo studio, ricerca, adattabilità e capacità di apprendere",
      "Possibilità di popolarità, onori e successo materiale"
    ],
    unfavorable: [
      "Ansia, indiscrezione, eccesso di curiosità o instabilità"
    ],
    context:
      "Robson ed Ebertin insistono sulla componente mercuriale: studio, ricerca, novità, movimento e forte curiosità."
  },

  Castor: {
    favorable: [
      "Intelletto rapido, distinzione, abilità legali o comunicative e predisposizione ai viaggi",
      "Possibilità di notorietà e talento mentale fuori dal comune"
    ],
    unfavorable: [
      "Oscillazioni di fortuna, tensione nervosa, controversie e instabilità"
    ],
    context:
      "La tradizione mercuriale di Castor collega brillantezza mentale e mobilità a una certa fragilità degli esiti, soprattutto se il resto del tema è difficile."
  },

  Pollux: {
    favorable: [
      "Coraggio, audacia, forza di penetrazione mentale e capacità di reagire nelle crisi"
    ],
    unfavorable: [
      "Impulsività, durezza, litigiosità e uso eccessivo della forza"
    ],
    context:
      "Stella di natura marziale. Ebertin ricorda che l'energia può essere costruttiva se disciplinata; Robson conserva una delineazione molto più severa."
  },

  Procyon: {
    favorable: [
      "Rapidità mentale, volontà, intraprendenza e capacità di mettere subito in pratica le idee",
      "Possibilità di successo, aiuti e riconoscimenti"
    ],
    unfavorable: [
      "Fretta, impazienza, arroganza e successi difficili da consolidare"
    ],
    context:
      "La tradizione Marte-Mercurio lega Procyon a iniziativa rapida e mente affilata; Ebertin ammonisce contro progetti nati troppo in fretta."
  },

  Bellatrix: {
    favorable: [
      "Coraggio, decisione, capacità strategica e organizzativa",
      "Potenziale di avanzamento quando l'energia è disciplinata"
    ],
    unfavorable: [
      "Aggressività, conflitti, rivalità e rovesci dovuti a scelte avventate"
    ],
    context:
      "Stella marziale-mercuriale: la tradizione ne valorizza il coraggio ma mette in guardia contro il combattere cause perdute o agire senza misura."
  }
};

const TRADITIONAL_PROFILES = {
  Diphda: [
    [],
    [
      "Avversità e difficoltà secondo la tradizione"
    ]
  ],

  Algenib: [
    [
      "Intelletto sviluppato, determinazione e possibilità di notorietà"
    ],
    [
      "Perdite o disonore in contesti sfavorevoli"
    ]
  ],

  Alpheratz: [
    [
      "Indipendenza, facilità nelle relazioni e possibile successo materiale"
    ],
    []
  ],

  "Baten Kaitos": [
    [
      "Capacità di reagire a circostanze difficili"
    ],
    [
      "Costrizioni, cambiamenti imposti e avversità"
    ]
  ],

  Mirach: [
    [
      "Amabilità, altruismo, sensibilità estetica e ispirazione artistica"
    ],
    []
  ],

  Sheratan: [
    [
      "Determinazione e iniziativa"
    ],
    [
      "Impulsività, aggressività e imprudenza"
    ]
  ],

  Hamal: [
    [
      "Forza d'iniziativa e decisione"
    ],
    [
      "Impulsività, aggressività e rischio di scelte avventate"
    ]
  ],

  Almach: [
    [
      "Abilità artistica, popolarità e possibilità di successo"
    ],
    []
  ],

  Algol: [
    [
      "Intensità, capacità di affrontare contenuti estremi o trasformativi"
    ],
[
      "La tradizione la associa a violenza, brutalità e crisi quando fortemente afflitta"
    ]
  ],

  Elnath: [
    [
      "Ricerca di equilibrio, interessi filosofici e possibilità di successo"
    ],
    [
      "Eccesso di durezza o combattività se il contesto è disarmonico"
    ]
  ],

  Alhena: [
    [
      "Attitudini artistiche, scientifiche e spirituali"
    ],
    []
  ],

  Canopus: [
    [
      "Cultura, conoscenza, saggezza e predisposizione al viaggio"
    ],
    [
      "Avversità o incidenti in configurazioni difficili"
    ]
  ],

  Acubens: [
    [
      "Tenacia e capacità protettiva"
    ],
    [
      "Tendenza alla conflittualità se esasperata"
    ]
  ],

  Alphard: [
    [
      "Sensibilità artistica e forte intensità emotiva"
    ],
    [
      "Eccessi passionali e rischio di intossicazioni nella tradizione"
    ]
  ],

  Zosma: [
    [
      "Sensibilità e capacità di comprendere la sofferenza"
    ],
    [
      "Malinconia, scoraggiamento o autosvalutazione"
    ]
  ],

  Denebola: [
    [
      "Generosità, indipendenza e capacità di cambiare rotta"
    ],
    [
      "Instabilità o rovesci in contesti sfavorevoli"
    ]
  ],

  Vindemiatrix: [
    [
      "Concentrazione e capacità analitica"
    ],
    [
      "Irritabilità, polemica e sarcasmo"
    ]
  ],

  Seginus: [
    [
      "Mente acuta, comunicazione e perspicacia"
    ],
    [
      "Perdite o tensioni attraverso gruppi e amicizie"
    ]
  ],

  Khambalia: [
    [
      "Mente penetrante e interesse per la ricerca"
    ],
    [
      "Polemica o inaffidabilità se mal espressa"
    ]
  ],

  Acrux: [
    [
      "Intuizione, orientamento spirituale e interesse per studi simbolici"
    ],
    []
  ],

  Zubenelgenubi: [
    [],
    [
      "Avversità e difficoltà relazionali secondo la tradizione"
    ]
  ],

  Zubeneschamali: [
    [
      "Buona disposizione, capacità intellettuali e artistiche, possibilità di onori"
    ],
    []
  ],

  Unukalhai: [
    [],
    [
      "Tensione, aggressività e avversità secondo la tradizione"
    ]
  ],

  Hadar: [
    [
      "Raffinatezza, socialità e possibilità di successo"
    ],
    []
  ],

  Toliman: [
    [
      "Amicizie, popolarità e facilitazioni"
    ],
    [
      "Eccessiva sicurezza se il contesto è disarmonico"
    ]
  ],

  Dschubba: [
    [
      "Forza di concentrazione e interesse per temi complessi"
    ],
    [
      "Malizia, durezza o incidenti nelle letture più severe"
    ]
  ],

  Acrab: [
    [
      "Acume e capacità strategica"
    ],
    [
      "Durezza, conflittualità e rischio di eccessi"
    ]
  ],

  Rasalgethi: [
    [
      "Energia, iniziativa e capacità di reagire"
    ],
    [
      "Rischio di conflitto e incidenti se mal canalizzata"
    ]
  ],

  Sabik: [
    [],
    [
      "Avversità, cattiva reputazione o difficoltà relazionali secondo la tradizione"
    ]
  ],

  Rasalhague: [
    [
      "Interesse per guarigione, conoscenza e ricerca"
    ],
    [
      "Complicazioni morali o relazionali nelle fonti tradizionali"
    ]
  ],

  Shaula: [
    [
      "Intensità e capacità di affrontare crisi"
    ],
    [
      "Pericolo, eccessi o situazioni tossiche nelle letture tradizionali"
    ]
  ],

  "Kaus Media": [
    [
      "Iniziativa e diplomazia"
    ],
    [
      "Rischio di impulsività"
    ]
  ],

  "Kaus Australis": [
    [
      "Ambizione, iniziativa e possibilità di successo"
    ],
    [
      "Imprudenza e cadute se il contesto è sfavorevole"
    ]
  ],

  "Kaus Borealis": [
    [
      "Ambizione, iniziativa e capacità di orientarsi verso un obiettivo"
    ],
    [
      "Imprudenza e instabilità degli esiti"
    ]
  ],

  Nunki: [
    [
      "Ottimismo, buona disposizione e interessi spirituali"
    ],
    []
  ],

  Altair: [
    [
      "Ambizione, coraggio e intraprendenza"
    ],
    [
      "Imprudenza e tendenza a prevaricare"
    ]
  ],

  Dabih: [
    [
      "Serietà, riservatezza e capacità di concentrazione"
    ],
    [
      "Malinconia e difficoltà affettive"
    ]
  ],

  Nashira: [
    [
      "Saggezza, equilibrio, senso di giustizia e resilienza"
    ],
    []
  ],

  Sadalsuud: [
    [
      "Intelligenza, strategia e possibilità di successo"
    ],
    [
      "Prove e difficoltà se il contesto è disarmonico"
    ]
  ],

  Sadalmelik: [
    [
      "Intelletto e interessi spirituali o simbolici"
    ],
    [
      "Prove e ritardi secondo la tradizione"
    ]
  ],

  Deneb: [
    [
      "Ingegno, apprendimento e capacità creativa"
    ],
    []
  ],

  Skat: [
    [
      "Mente acuta, interessi spirituali e amicizie utili"
    ],
    []
  ],

  Achernar: [
    [
      "Apertura mentale, orientamento spirituale e possibilità di onori"
    ],
    []
  ],

  Markab: [
    [
      "Mente acuta, comunicazione e capacità di ottenere riconoscimenti"
    ],
    [
      "Impulsività e rischi se il contesto è fortemente disarmonico"
    ]
  ],

  Scheat: [
    [
      "Creatività, immaginazione e capacità mentale"
    ],
    [
      "La tradizione conserva significati severi relativi a crisi e incidenti"
    ]
  ]
};


SOURCES.italianTraditional = {author:"Repertorio tradizionale italiano",work:"Sintesi del primo rapporto",period:"moderno",reference:"Attribuzione secondaria da verificare"};
SOURCES.consolidated = {author:"Ricerche precedenti",work:"Gruppi alfabetici e repertori",period:"2026",reference:"Riferimenti riportati nelle singole schede; non verificati nuovamente"};
for (const [name,p] of Object.entries(MAJOR_PROFILES)) addMeaning(name,"robson",p.favorable,p.unfavorable,p.context);
for (const [name,[f,u]] of Object.entries(TRADITIONAL_PROFILES)) addMeaning(name,"italianTraditional",f,u,"Sintesi secondaria del primo rapporto.");
export const ADDITIONAL_RESEARCH = [
  [
    "Acamar",
    "Noonan, 1990, p. 47",
    "Incarichi pubblici e interessi religiosi"
  ],
  [
    "Ain",
    "Astrowiki, Ain",
    "Predisposizione artistica"
  ],
  [
    "Albali",
    "Noonan, 1990, p. 40",
    "Fortuna e avversità, persecuzioni"
  ],
  [
    "Albireo",
    "Robson, p. 118",
    "Amabilità, sensibilità estetica e fortuna nelle difficoltà"
  ],
  [
    "Alchiba",
    "Astrology King, Alchiba",
    "Studio, determinazione, rigidità e irritabilità; attribuzione spettrale moderna"
  ],
  [
    "Algedi",
    "Repertori precedenti",
    "Generosità, altruismo e sacrificio"
  ],
  [
    "Alioth",
    "Ebertin e Vehlow",
    "Avversità, delusioni e difficoltà familiari e professionali"
  ],
  [
    "Alkaid",
    "Ebertin e Vehlow",
    "Dolore, lutti e distruttività"
  ],
  [
    "Alkes",
    "Noonan, 1990, p. 53",
    "Prestigio e riconoscimento"
  ],
  [
    "Alnilam",
    "Astrowiki, Alnilam",
    "Riconoscimenti pubblici transitori"
  ],
  [
    "Alphecca",
    "Robson",
    "Talento artistico, dignità e riconoscimenti"
  ],
  [
    "Ascella",
    "Robson, p. 141",
    "Fortuna, felicità e soddisfazione"
  ],
  [
    "Castra",
    "Robson; Noonan",
    "Robson: aggressività e scarso autocontrollo. Noonan: influenza benefica; contesta la collocazione adottata da Robson."
  ],
  [
    "Sinistra",
    "Robson",
    "Trasgressività e conflitto con le convenzioni"
  ],
  [
    "Polis",
    "Repertori precedenti",
    "Ambizione, intuito, capacità direttive e predominio"
  ],
  [
    "Manubrium",
    "Repertori precedenti",
    "Coraggio, combattività, impetuosità e imprudenza"
  ],
  [
    "Unukalhai",
    "Repertori precedenti",
    "Audacia, trasgressione e rovesci di fortuna"
  ],
  [
    "Wasat",
    "Robson; Morse",
    "Severità e pessimismo; capacità comunicative e amministrative secondo Morse"
  ],
  [
    "Zaurak",
    "Ebertin, p. 23",
    "Malinconia e preoccupazioni"
  ],
  [
    "Merak",
    "Constellations of Words",
    "Ambizione e desiderio di comando"
  ],
  [
    "Mintaka",
    "Constellations of Words",
    "Memoria, operosità e capacità organizzative"
  ],
  [
    "Zavijava",
    "Robson, p. 219; Morse, pp. 68-69",
    "Generosità, combattività, precisione e autoritarismo"
  ],
  [
    "Cursa",
    "Morse; Astrology King",
    "Entusiasmo per la conoscenza e ricerca spirituale; attribuzioni moderne di creatività e idealismo"
  ],
  [
    "Menkalinan",
    "Robson, pp. 175-176; Noonan, p. 17; Ebertin, p. 37",
    "Eccesso di piaceri, perdita di prestigio e rovesci di fortuna; Ebertin ammette esiti favorevoli condizionati"
  ],
  [
    "Mirfak",
    "Repertori moderni, gruppo 7",
    "Ambizione disciplinata, coraggio e capacità di affrontare difficoltà"
  ],
  [
    "Mirzam",
    "Repertori moderni, gruppo 7",
    "Grazia, comunicazione e desiderio di essere ascoltati"
  ],
  [
    "Phact",
    "Repertori moderni, gruppo 7",
    "Armonia, equilibrio interiore e interessi spirituali"
  ],
  [
    "Propus",
    "Eric Morse",
    "Capacità di esprimere idee intelligenti in modo convincente"
  ],
  [
    "Schedar",
    "Astrology King",
    "Riconoscimenti, inclinazioni mistiche, piaceri e sofferenze sentimentali; attribuzione moderna"
  ],
  [
    "Tejat",
    "Robson; Morse; Astrology King",
    "Energia, protezione, organizzazione, intelligenza e persuasività"
  ],
  [
    "Yed Prior",
    "Robson, p. 218",
    "Ribellione, trasgressione e provocazione"
  ]
];
for (const [name,ref,meaning] of ADDITIONAL_RESEARCH) addMeaning(name,"consolidated",[],[],meaning+". Riferimento riportato: "+ref+".");
// Attribuzioni riportate nei gruppi alfabetici, da ricontrollare sulle fonti.
for (const [name,planets,ref] of [
 ["Albireo",["Venere","Mercurio"],"Robson"],
 ["Alkaid",["Marte","Urano","Saturno"],"Ebertin"],
 ["Alnilam",["Giove","Saturno"],"Astrowiki"],
 ["Alphecca",["Venere","Mercurio"],"Robson"],
 ["Ascella",["Giove","Mercurio"],"Robson"],
 ["Wasat",["Saturno"],"Robson"],
 ["Zaurak",["Saturno"],"Ebertin"],
 ["Menkalinan",["Marte","Mercurio"],"Robson"],
 ["Yed Prior",["Saturno","Venere"],"Robson"]
]) addNature(name,"consolidated",planets,ref);
export const UNMATCHED_RESEARCH = [
 ...ADDITIONAL_RESEARCH.filter(([name])=>!findFixedStarInterpretation(name)),
 ...Object.entries(TRADITIONAL_PROFILES).filter(([name])=>!findFixedStarInterpretation(name) && !ADDITIONAL_RESEARCH.some(([n])=>normalizeName(n)===normalizeName(name))).map(([name,[f,u]])=>[name,"Primo rapporto",[...f,...u].join("; ")])
];
// Thuban: attribuzione condizionata alla levata, non significato generale.
addNote("Thuban","Noonan associa la gestione delle risorse economiche alla levata; non generalizzata alla congiunzione eclittica.");
SOURCES.thubanModern = {author:"Astrology King",work:"Fixed Star Thuban",period:"moderno",reference:"https://astrologyking.com/thuban-star/ — analogia spettrale moderna"};
SOURCES.ianScott = {author:"Ian Scott",work:"Thuban Fixed Star Astrology Meaning",period:"moderno",reference:"https://sentientmetaphysics.com/fixed-star-thuban/"};
SOURCES.thubanWiki = {author:"Astrodienst Astrowiki",work:"Thuban",period:"repertorio moderno",reference:"https://www.astro.com/astrowiki/en/Thuban"};
addNature("Thuban","thubanWiki",["Saturno","Marte"],"Attribuzione tradizionale riferita alle stelle luminose del Drago, riportata da Astrowiki per Thuban.");
addNature("Thuban","thubanModern",["Venere","Giove"],"Analogia moderna basata sulla classe spettrale, non attribuzione individuale di Tolomeo.");
addMeaning("Thuban","ianScott",["Attitudini artistiche ed espressive","Capacità di guida e collaborazione"],["Contrasti familiari","Difficoltà nel trovare compromessi","Impulsività emotiva"],"Interpretazione astrologica moderna individuale, non previsione scientificamente validata.");

// Recupero delle attribuzioni riportate nei gruppi alfabetici.
// Le fonti originali non sono state ricontrollate in questa revisione.
for (const [name,ref,meaning] of [
 ["Ain","Gruppo 1","Prestigio, comunicazione, fortuna e possibili rovesci."],
 ["Sadalsuud","Gruppo 9; Tolomeo e Simmonite per le nature","Originalità, intuizione, immaginazione, prestigio e ricchezza; possibili scandali e discredito."],
 ["Ras Algethi","Gruppo 8","Audacia, ricerca del potere, piaceri e possibili difficoltà relazionali."],
 ["Nashira","Gruppo 7","Interessi spirituali secondo attribuzioni moderne da verificare."],
 ["Nunki","Gruppo 7","Intuizione e interessi spirituali secondo attribuzioni moderne da verificare."],
 ["Mirach","Gruppo 7","Sensibilità artistica, affettività e trasformazione secondo attribuzioni moderne da verificare."],
 ["Capella","Gruppo 3","Curiosità e ricerca; attribuzione da verificare."],
 ["Algenib","Gruppo 1; Ebertin e Robson","Acutezza mentale, eloquenza e determinazione; possibili discredito e avversità."],
 ["Alkes","Gruppo 2","Prestigio e riconoscimento."],
 ["Schedar","Gruppo 9","Buon carattere e appoggio di persone influenti secondo attribuzioni moderne da verificare."]
]) addMeaning(name,"consolidated",[],[],meaning+" Riferimento riportato: "+ref);
for (const [name,planets,ref] of [
 ["Ain",["Venere","Luna"],"Gruppo 1"],["Ain",["Sole","Marte"],"Gruppo 1, moderno"],
 ["Algedi",["Venere","Marte"],"Tolomeo, gruppo 1"],["Algedi",["Venere","Mercurio"],"Simmonite, gruppo 1"],
 ["Alchiba",["Mercurio","Saturno"],"Gruppo 1, moderno"],
 ["Cursa",["Giove","Mercurio"],"Morse, gruppo 4"],["Cursa",["Venere","Mercurio"],"Gruppo 4, moderno"],
 ["Menkalinan",["Venere"],"Noonan, gruppo 6"],["Menkalinan",["Giove","Marte","Venere"],"Ebertin, gruppo 6"],
 ["Mintaka",["Giove","Saturno"],"Gruppo 7"],["Mirfak",["Giove","Saturno"],"Gruppo 7"],["Mirzam",["Venere"],"Gruppo 7, moderno"],
 ["Phact",["Venere","Mercurio"],"Gruppo 7, moderno"],["Rastaban",["Saturno","Venere"],"Gruppo 8"],["Rotanev",["Saturno","Marte"],"Gruppo 8"],
 ["Sadalsuud",["Saturno","Mercurio"],"Tolomeo, gruppo 9"],["Sadalsuud",["Urano"],"Simmonite, gruppo 9"],
 ["Schedar",["Marte"],"Gruppo 9, moderno"],["Tejat",["Mercurio","Venere"],"Gruppo 10"],["Tejat",["Saturno"],"Gruppo 10, moderno"]
]) addNature(name,"consolidated",planets,ref);
addNote("Sadachbia","Gruppo 8: fortuna e cose nascoste, attribuzione etimologica non sufficiente per una scheda individuale.");
addNote("Porrima","Gruppo 8: natura Mercurio-Venere da verificare; nessun significato individuale recuperato.");
addNote("Syrma","Gruppo 10: significato della mansione lunare Al Ghafr, non trasferito alla singola stella.");

for (const record of records) {
  record.interpretations = record.interpretations.filter((v,i,a)=>a.findIndex(w=>JSON.stringify(w)===JSON.stringify(v))===i);
  record.planetaryNature = record.planetaryNature.filter((p,i,a)=>a.findIndex(q=>q.source===p.source && q.note===p.note && [...q.planets].sort().join() === [...p.planets].sort().join())===i);
  for (const p of [...record.planetaryNature,...record.interpretations]) p.evidence=["thubanModern","ianScott","thubanWiki"].includes(p.source)?"research-report-pending-source-audit":"research-report-pending-source-audit";
}

for (const record of records) {
  const nature = record.planetaryNature;

  for (let i = 0; i < nature.length; i++) {
    for (let j = i + 1; j < nature.length; j++) {
      const first = nature[i];
      const second = nature[j];

      if (first.source === second.source && first.note === second.note) {
        continue;
      }

      const a = [...first.planets].sort().join("|");
      const b = [...second.planets].sort().join("|");

      if (a !== b) {
        record.divergences.push({
          field: "planetaryNature",
          firstSource: first.source,
          firstValue: first.planets,
          secondSource: second.source,
          secondValue: second.planets
        });
      }
    }
  }

  if (record.interpretations.length > 0) {
    record.documentationStatus =
      record.planetaryNature.length > 0
        ? "partial"
        : "general-meaning-only";
  } else if (record.planetaryNature.length > 0) {
    record.documentationStatus =
      "planetary-nature-only";
  }
}

// ======================================================
// OGGETTI TRADIZIONALI NON STELLARI
// ======================================================

export const NON_STELLAR_TRADITIONAL_OBJECTS = [
  {
    name: "Praesepe",
    identifier: "M44",
    objectType: "open-cluster"
  },
  {
    name: "Pleiades",
    identifier: "M45",
    objectType: "open-cluster"
  },
  {
    name: "Copula",
    identifier: "M51",
    objectType: "galaxy"
  },
  {
    name: "Aculeus",
    objectType: "cluster"
  },
  {
    name: "Acumen",
    objectType: "cluster"
  }
];

// ======================================================
// ESPORTAZIONI
// ======================================================

export const FIXED_STAR_INTERPRETATIONS = records;

/*
 * Conservato per compatibilità con eventuale codice esistente.
 * Il progetto non utilizza più interpretazioni specifiche
 * stella × pianeta/ASC/MC.
 */
export function getConjunctionInterpretations(
  starName,
  natalPoint
) {
  void starName;
  void natalPoint;
  return [];
}

/*
 * Una congiunzione planetaria mancante NON è più un gap.
 * Sono rilevanti soltanto natura planetaria e significato generale.
 */
export function fixedStarInterpretationGaps() {
  return records
    .map(record => ({
      name: record.name,
      hip: record.identifiers?.hip || null,

      missingPlanetaryNature:
        record.planetaryNature.length === 0,

      missingGeneralMeaning:
        record.interpretations.length === 0
    }))
    .filter(record =>
      record.missingPlanetaryNature ||
      record.missingGeneralMeaning
    );
}

export function getInterpretationStatistics() {
  return {
    version: INTERPRETATION_VERSION,

    totalStars: records.length,

    starsWithPlanetaryNature:
      records.filter(
        star => star.planetaryNature.length > 0
      ).length,

    starsWithGeneralMeaning:
      records.filter(
        star => star.interpretations.length > 0
      ).length,

    starsWithHistoricalConfigurations:
      records.filter(
        star =>
          star.historicalConfigurations.length > 0
      ).length,

    // Intenzionalmente zero:
    // non si usano più interpretazioni specifiche
    // per il pianeta o l'angolo congiunto.
    documentedConjunctions: 0,

    starsWithDivergences:
      records.filter(
        star => star.divergences.length > 0
      ).length,

    pendingStars:
      records.filter(
        star =>
          star.interpretations.length === 0
      ).length
  };
}
