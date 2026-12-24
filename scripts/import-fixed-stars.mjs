
// PROTOCOLLO DI RISONANZA BIOGRAFICA
// Ideato da Giuseppe Galeota
// Catalogo astronomico HYG 4.1
// David Nash / Astronexus - CC BY-SA 4.0

import { mkdir, writeFile } from "node:fs/promises";

const SOURCE =
    "https://raw.githubusercontent.com/" +
    "astronexus/HYG-Database/main/" +
    "hyg/CURRENT/hygdata_v41.csv";

const LICENSE =
    "https://creativecommons.org/licenses/by-sa/4.0/";

const SELECTED_STARS = `
Alpheratz
Mirach
Almach
Algenib
Scheat
Markab
Alcyone
Atlas
Electra
Maia
Merope
Taygeta
Celaeno
Sterope
Aldebaran
Elnath
Ain
Algol
Mirfak
Capella
Menkalinan
Betelgeuse
Rigel
Bellatrix
Mintaka
Alnilam
Alnitak
Saiph
Meissa
Sirius
Mirzam
Adhara
Wezen
Aludra
Furud
Procyon
Gomeisa
Castor
Pollux
Alhena
Wasat
Mebsuta
Mekbuda
Tejat
Propus
Asellus Borealis
Asellus Australis
Acubens
Regulus
Denebola
Zosma
Chertan
Algieba
Adhafera
Rasalas
Alterf
Subra
Spica
Vindemiatrix
Porrima
Zavijava
Zaniah
Syrma
Heze
Auva
Arcturus
Izar
Muphrid
Nekkar
Seginus
Alkaid
Mizar
Alcor
Alioth
Dubhe
Merak
Phecda
Megrez
Polaris
Kochab
Pherkad
Alphecca
Antares
Acrab
Dschubba
Shaula
Lesath
Sargas
Girtab
Alniyat
Zubenelgenubi
Zubeneschamali
Zubenelhakrabi
Rasalhague
Sabik
Yed Prior
Yed Posterior
Cebalrai
Ras Algethi
Kornephoros
Vega
Sheliak
Sulafat
Altair
Tarazed
Alshain
Deneb
Sadr
Albireo
Gienah
Nunki
Kaus Australis
Kaus Media
Kaus Borealis
Ascella
Rukbat
Arkab Prior
Arkab Posterior
Algedi
Dabih
Nashira
Deneb Algedi
Sadalmelik
Sadalsuud
Sadachbia
Skat
Albali
Ancha
Fomalhaut
Achernar
Acamar
Cursa
Zaurak
Rana
Azha
Canopus
Avior
Miaplacidus
Suhail
Naos
Regor
Acrux
Mimosa
Gacrux
Hadar
Rigil Kentaurus
Toliman
Menkent
Alphard
Diphda
Menkar
Mira
Hamal
Sheratan
Mesarthim
Botein
Alrescha
Fumalsamakah
Torcular
Revati
Caph
Schedar
Navi
Ruchbah
Segin
Alderamin
Alfirk
Errai
Eltanin
Rastaban
Thuban
Edasich
Altais
Grumium
Kitalpha
Sualocin
Rotanev
Enif
Matar
Homam
Biham
Ankaa
Alkes
Algorab
Gienah Corvi
Kraz
Minkar
Alchiba
Phact
Wazn
`.trim().split(/\r?\n/);

// IDENTIFICATIVI ASTRONOMICI PRIORITARI

const HIP_OVERRIDES = {

    "Sterope": 17579,

    "Auva": 63090,

    "Girtab": 86670,

    "Regor": 39953,

    "Navi": 4427,

    "Gienah": 59803,

    "Gienah Corvi": 59803,

    "Minkar": 59316
};

// NOMI PRINCIPALI E ALTERNATIVI

const STAR_METADATA = {

    17579: {
        name: "Sterope",
        aliases: [
            "Asterope",
            "Sterope I",
            "21 Tauri"
        ]
    },

    63090: {
        name: "Auva",
        aliases: [
            "Minelauva",
            "Minelava",
            "Delta Virginis"
        ]
    },

    86670: {
        name: "Girtab",
        aliases: [
            "Kappa Scorpii"
        ]
    },

    39953: {
        name: "Regor",
        aliases: [
            "Gamma Velorum",
            "Gamma 2 Velorum",
            "Suhail Al Muhlif"
        ]
    },

    4427: {
        name: "Navi",
        aliases: [
            "Gamma Cassiopeiae"
        ]
    },

    59803: {
        name: "Gienah",
        aliases: [
            "Gienah Corvi",
            "Gienah Ghurab",
            "Gamma Corvi"
        ]
    },

    59316: {
        name: "Minkar",
        aliases: [
            "Epsilon Corvi"
        ]
    }
};

function normalizeName(value) {

    return String(value || "")

        .normalize("NFD")

        .replace(/[\u0300-\u036f]/g, "")

        .toLowerCase()

        .replace(/[^a-z0-9]/g, "");
}

function parseCSV(text) {

    const rows = [];

    let row = [];

    let field = "";

    let quoted = false;

    for (let i = 0; i < text.length; i++) {

        const char = text[i];

        if (char === '"') {

            if (quoted && text[i + 1] === '"') {

                field += '"';

                i++;

            } else {

                quoted = !quoted;
            }

        } else if (char === "," && !quoted) {

            row.push(field);

            field = "";

        } else if (char === "\n" && !quoted) {

            row.push(field);

            rows.push(row);

            row = [];

            field = "";

        } else if (char !== "\r") {

            field += char;
        }
    }

    if (quoted) {

        throw new Error("CSV non valido.");
    }

    if (field.length || row.length) {

        row.push(field);

        rows.push(row);
    }

    return rows;
}

function numeric(value) {

    if (
        value === undefined ||
        value === null ||
        String(value).trim() === ""
    ) {

        return null;
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? number
        : null;
}

console.log("Scaricamento catalogo HYG 4.1...");

const response = await fetch(SOURCE);

if (!response.ok) {

    throw new Error(

        "Catalogo non disponibile: " +

        response.status
    );
}

const csv = await response.text();

const rows = parseCSV(csv);

const headers = rows.shift();

headers[0] = headers[0].replace(/^\uFEFF/, "");

const required = [

    "id",
    "proper",
    "hip",
    "hd",
    "hr",
    "ra",
    "dec",
    "pmra",
    "pmdec",
    "mag",
    "con"
];

for (const field of required) {

    if (!headers.includes(field)) {

        throw new Error(

            "Campo astronomico mancante: " +

            field
        );
    }
}

// INDICIZZAZIONE DEL CATALOGO

const byName = new Map();

const byHIP = new Map();

for (const row of rows) {

    const data = Object.fromEntries(

        headers.map((header, index) => [

            header,

            row[index]
        ])
    );

    if (!data.id || data.id === "0") continue;

    const name = data.proper?.trim();

    const hip = numeric(data.hip);

    if (name) {

        const key = normalizeName(name);

        if (!byName.has(key)) {

            byName.set(key, []);
        }

        byName.get(key).push(data);
    }

    if (hip !== null) {

        if (!byHIP.has(hip)) {

            byHIP.set(hip, []);
        }

        byHIP.get(hip).push(data);
    }
}

// ESTRAZIONE E CONTROLLO

const importedStars = new Map();

const missing = [];

const incomplete = [];

const duplicates = [];

const ambiguous = [];

let resolved = 0;

for (const requestedName of SELECTED_STARS) {

    const override = HIP_OVERRIDES[requestedName];

    const candidates = override !== undefined

        ? byHIP.get(override) || []

        : byName.get(
            normalizeName(requestedName)
        ) || [];

    if (!candidates.length) {

        missing.push(requestedName);

        continue;
    }

    if (candidates.length > 1) {

        ambiguous.push({

            name: requestedName,

            candidates: candidates.map(data => ({

                id: data.id,

                hip: numeric(data.hip),

                name: data.proper || null
            }))
        });

        continue;
    }

    const data = candidates[0];

    const hip = numeric(data.hip);

    const raHours = numeric(data.ra);

    const dec = numeric(data.dec);

    const pmra = numeric(data.pmra);

    const pmdec = numeric(data.pmdec);

    const magnitude = numeric(data.mag);

    if (

        raHours === null ||

        raHours < 0 ||

        raHours >= 24 ||

        dec === null ||

        Math.abs(dec) > 90 ||

        pmra === null ||

        pmdec === null ||

        magnitude === null

    ) {

        incomplete.push(requestedName);

        continue;
    }

    resolved++;

    const uniqueKey = hip !== null

        ? "HIP-" + hip

        : "HYG-" + data.id;

    const metadata = STAR_METADATA[hip];

    const name = metadata?.name ||

        data.proper?.trim() ||

        requestedName;

    const aliases = [...new Set([

        ...(metadata?.aliases || []),

        requestedName,

        data.proper?.trim()

    ].filter(Boolean))]

        .filter(alias =>

            normalizeName(alias) !==

            normalizeName(name)
        );

    if (importedStars.has(uniqueKey)) {

        const existing = importedStars.get(uniqueKey);

        existing.aliases = [...new Set([

            ...existing.aliases,

            ...aliases,

            requestedName

        ])].filter(alias =>

            normalizeName(alias) !==

            normalizeName(existing.name)
        );

        duplicates.push({

            name: requestedName,

            mergedInto: existing.name,

            hip
        });

        continue;
    }

    importedStars.set(uniqueKey, {

        id: "HYG-" + data.id,

        name,

        aliases,

        constellation: data.con || null,

        identifiers: {

            hip,

            hd: numeric(data.hd),

            hr: numeric(data.hr)
        },

        astronomy: {

            epoch: "J2000.0",

            ra: raHours * 15,

            dec,

            pmra,

            pmdec,

            magnitude,

            distanceParsec:
                numeric(data.dist),

            radialVelocity:
                numeric(data.rv)
        }
    });
}

const stars = [...importedStars.values()];

stars.sort(

    (a, b) => a.name.localeCompare(b.name)
);

// CONTROLLO DI COERENZA

if (!stars.length) {

    throw new Error("Nessuna stella importata.");
}

if (

    resolved +

    missing.length +

    incomplete.length +

    ambiguous.length !==

    SELECTED_STARS.length

) {

    throw new Error(

        "Errore nel conteggio delle stelle."
    );
}

if (

    stars.length + duplicates.length !== resolved

) {

    throw new Error(

        "Errore nel controllo delle duplicazioni."
    );
}

const output = {

    source: {

        name: "HYG Database",

        version: "4.1",

        author: "David Nash / Astronexus",

        url: SOURCE,

        license: "CC BY-SA 4.0",

        licenseUrl: LICENSE,

        modifications:

            "Selezione delle stelle, conversione RA " +

            "da ore a gradi, associazione dei nomi " +

            "alternativi e rimozione duplicati."
    },

    units: {

        ra: "degrees",

        dec: "degrees",

        pmra: "mas/year",

        pmdec: "mas/year",

        magnitude: "apparent visual magnitude"
    },

    requested: SELECTED_STARS.length,

    resolved,

    imported: stars.length,

    missing,

    incomplete,

    ambiguous,

    duplicates,

    stars
};

await mkdir("src/data", {

    recursive: true
});

await writeFile(

    "src/data/fixed-stars-astronomy.json",

    JSON.stringify(output, null, 2),

    "utf8"
);

console.log("Importazione completata.");

console.log("Nomi richiesti:", output.requested);

console.log("Nomi risolti:", output.resolved);

console.log("Stelle uniche:", output.imported);

console.log("Nomi mancanti:", output.missing);

console.log("Dati incompleti:", output.incomplete);

console.log("Corrispondenze ambigue:", output.ambiguous);

console.log("Duplicati unificati:", output.duplicates);
