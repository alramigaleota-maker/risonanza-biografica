
import astronomyCatalog from "./data/fixed-stars-astronomy.json";

export const INTERPRETATION_VERSION = "1.0.0";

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
    reference: "Catalogo delle singole stelle"
  },

  lilly: {
    author: "William Lilly",
    work: "Christian Astrology",
    period: "1647"
  },

  ebertin: {
    author: "Reinhold Ebertin e Georg Hoffmann",
    work: "Fixed Stars and Their Interpretation"
  },

  brady: {
    author: "Bernadette Brady",
    work: "Brady's Book of Fixed Stars",
    period: "1998"
  },

  rosenberg: {
    author: "Diana K. Rosenberg",
    work: "Secrets of the Ancient Skies",
    period: "2012"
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
  "Le interpretazioni appartengono alla tradizione astrologica e non costituiscono previsioni scientificamente validate.";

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

  conjunctions: Object.fromEntries(
    NATAL_POINTS.map(point => [point, []])
  ),

  documentationStatus: "pending"
}));

const byName = new Map();
const byHIP = new Map();

for (const record of records) {
  for (const name of [
    record.name,
    ...record.aliases
  ]) {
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
  const matches =
    byName.get(normalizeName(name)) || [];

  return matches.length === 1
    ? matches[0]
    : null;
}

export function findInterpretationByHIP(hip) {
  return byHIP.get(Number(hip)) || null;
}

function registerSource(record, source) {
  if (!record.sources.includes(source)) {
    record.sources.push(source);
  }

  record.documentationStatus = "partial";
}

function addNature(name, source, planets, note = "") {
  const record = findFixedStarInterpretation(name);

  if (!record) return;

  record.planetaryNature.push({
    source,
    planets,
    note,
    evidence: "research-report"
  });

  registerSource(record, source);
}

function addNatureGroup(names, source, planets) {
  for (const name of names) {
    addNature(name, source, planets);
  }
}

function addMeaning(
  name,
  source,
  favorable,
  unfavorable,
  context = ""
) {
  const record = findFixedStarInterpretation(name);

  if (!record) return;

  record.interpretations.push({
    source,
    favorable,
    unfavorable,
    context,
    evidence: "research-report"
  });

  registerSource(record, source);
}

function addHistoricalConfiguration(
  name,
  source,
  technique,
  description
) {
  const record = findFixedStarInterpretation(name);

  if (!record) return;

  record.historicalConfigurations.push({
    source,
    technique,
    description,
    usableAsEclipticConjunction: false
  });

  registerSource(record, source);
}

function addNote(name, note) {
  const record = findFixedStarInterpretation(name);

  if (record) {
    record.notes.push(note);
  }
}

// =========================================
// TOLOMEO
// =========================================

addNature(
  "Regulus",
  "ptolemy",
  ["Marte", "Giove"]
);

addNature(
  "Spica",
  "ptolemy",
  ["Venere", "Marte"],
  "Prevalenza della natura venusiana."
);

addNature(
  "Antares",
  "ptolemy",
  ["Marte", "Giove"],
  "Prevalenza della natura marziale."
);

addNature(
  "Castor",
  "ptolemy",
  ["Mercurio"]
);

addNature(
  "Pollux",
  "ptolemy",
  ["Marte"]
);

addNature(
  "Aldebaran",
  "ptolemy",
  ["Marte"]
);

// =========================================
// ANONIMO DEL 379
// =========================================

addNatureGroup(
  [
    "Spica",
    "Vega",
    "Fomalhaut",
    "Deneb",
    "Alphecca"
  ],
  "anonymous379",
  ["Venere", "Mercurio"]
);

addNatureGroup(
  [
    "Regulus",
    "Arcturus",
    "Altair",
    "Antares"
  ],
  "anonymous379",
  ["Giove", "Marte"]
);

addNatureGroup(
  [
    "Rigel",
    "Alnilam",
    "Capella",
    "Algol"
  ],
  "anonymous379",
  ["Giove", "Saturno"]
);

addNatureGroup(
  [
    "Sirius",
    "Pollux"
  ],
  "anonymous379",
  ["Marte"]
);

addNatureGroup(
  [
    "Zubeneschamali",
    "Castor"
  ],
  "anonymous379",
  ["Giove", "Mercurio"]
);

addNatureGroup(
  [
    "Bellatrix",
    "Procyon",
    "Betelgeuse",
    "Alpheratz"
  ],
  "anonymous379",
  ["Marte", "Mercurio"]
);

addNature(
  "Achernar",
  "anonymous379",
  ["Giove", "Venere"]
);

addNatureGroup(
  [
    "Denebola",
    "Zosma",
    "Alphard"
  ],
  "anonymous379",
  ["Saturno", "Venere"]
);

addNature(
  "Aldebaran",
  "anonymous379",
  ["Marte", "Venere"]
);

for (const name of [
  "Regulus",
  "Arcturus",
  "Altair",
  "Antares"
]) {
  addHistoricalConfiguration(
    name,
    "anonymous379",
    "angularita-storica",
    "La tradizione associa queste configurazioni a prestigio, comando, iniziativa e combattività, contemplando anche possibili difficoltà negli esiti finali. Il contesto originale riguarda soprattutto levata e culminazione."
  );
}

addHistoricalConfiguration(
  "Aldebaran",
  "anonymous379",
  "configurazione-lunare-storica",
  "L'autore tratta una particolare configurazione con la Luna e considera anche il rapporto con Antares. Non è una delineazione generalizzabile a tutti i pianeti."
);

// =========================================
// VIVIAN E. ROBSON
// =========================================

addNature(
  "Bellatrix",
  "robson",
  ["Marte", "Mercurio"]
);

addNature(
  "Baten Kaitos",
  "robson",
  ["Saturno"]
);

addMeaning(
  "Baten Kaitos",
  "robson",
  [
    "Possibilità di superare situazioni difficili",
    "Salvataggio da circostanze avverse"
  ],
  [
    "Costrizioni",
    "Spostamenti imposti dalle circostanze",
    "Situazioni accidentali"
  ],
  "Sintesi della tradizione astrologica storica riportata nella ricerca bibliografica."
);

// =========================================
// NOTE DI IDENTIFICAZIONE
// =========================================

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
  "Le interpretazioni collettive delle Pleiadi non sono automaticamente attribuite alla singola stella."
);

addNote(
  "Prima Hyadum",
  "Identificata con Gamma Tauri, HIP 20205."
);

addNote(
  "Baten Kaitos",
  "Identificata con Zeta Ceti, HIP 8645."
);

addNote(
  "Labrum",
  "Identificata con Delta Crateris, HIP 55282."
);

// =========================================
// OGGETTI NON STELLARI
// =========================================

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

// =========================================
// DIVERGENZE TRA AUTORI
// =========================================

for (const record of records) {
  const nature = record.planetaryNature;

  for (let i = 0; i < nature.length; i++) {
    for (let j = i + 1; j < nature.length; j++) {
      const first = nature[i];
      const second = nature[j];

      if (first.source === second.source) {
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
}

// =========================================
// ESPORTAZIONE DEL DATABASE
// =========================================

export const FIXED_STAR_INTERPRETATIONS = records;

export function getConjunctionInterpretations(
  starName,
  natalPoint
) {
  const record =
    findFixedStarInterpretation(starName);

  if (!record) return [];

  return record.conjunctions[natalPoint] || [];
}

export function fixedStarInterpretationGaps() {
  return records.map(record => ({
    name: record.name,
    hip: record.identifiers?.hip || null,

    missingPlanetaryNature:
      record.planetaryNature.length === 0,

    missingGeneralMeaning:
      record.interpretations.length === 0,

    missingConjunctions:
      NATAL_POINTS.filter(
        point =>
          record.conjunctions[point].length === 0
      )
  })).filter(record =>
    record.missingPlanetaryNature ||
    record.missingGeneralMeaning ||
    record.missingConjunctions.length > 0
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

    documentedConjunctions:
      records.reduce(
        (total, star) =>
          total + NATAL_POINTS.reduce(
            (sum, point) =>
              sum + star.conjunctions[point].length,
            0
          ),
        0
      ),

    starsWithDivergences:
      records.filter(
        star => star.divergences.length > 0
      ).length,

    pendingStars:
      records.filter(
        star => star.documentationStatus === "pending"
      ).length
  };
}
