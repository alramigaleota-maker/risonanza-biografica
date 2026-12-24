
// PROTOCOLLO DI RISONANZA BIOGRAFICA
// Ideato da Giuseppe Galeota
//
// Importazione del catalogo astronomico HYG 4.1.
// Dati originali: David Nash / Astronexus.
// Licenza dati: CC BY-SA 4.0.

import { mkdir, writeFile } from "node:fs/promises";

const SOURCE =
    "https://raw.githubusercontent.com/" +
    "astronexus/HYG-Database/main/" +
    "hyg/CURRENT/hygdata_v41.csv";

const LICENSE =
    "https://creativecommons.org/licenses/by-sa/4.0/";

// Elenco iniziale delle stelle di interesse astrologico.
// Il catalogo interpretativo verra ampliato separatamente.

const SELECTED_STARS = [

    "Alpheratz",
    "Mirach",
    "Almach",
    "Algenib",
    "Scheat",
    "Markab",
    "Alcyone",
    "Atlas",
    "Electra",
    "Maia",
    "Merope",
    "Taygeta",
    "Celaeno",
    "Sterope",
    "Aldebaran",
    "Elnath",
    "Ain",
    "Algol",
    "Mirfak",
    "Capella",
    "Menkalinan",
    "Betelgeuse",
    "Rigel",
    "Bellatrix",
    "Mintaka",
    "Alnilam",
    "Alnitak",
    "Saiph",
    "Meissa",
    "Sirius",
    "Mirzam",
    "Adhara",
    "Wezen",
    "Aludra",
    "Furud",
    "Procyon",
    "Gomeisa",
    "Castor",
    "Pollux",
    "Alhena",
    "Wasat",
    "Mebsuta",
    "Mekbuda",
    "Tejat",
    "Propus",
    "Asellus Borealis",
    "Asellus Australis",
    "Acubens",
    "Regulus",
    "Denebola",
    "Zosma",
    "Chertan",
    "Algieba",
    "Adhafera",
    "Rasalas",
    "Alterf",
    "Subra",
    "Spica",
    "Vindemiatrix",
    "Porrima",
    "Zavijava",
    "Zaniah",
    "Syrma",
    "Heze",
    "Auva",
    "Arcturus",
    "Izar",
    "Muphrid",
    "Nekkar",
    "Seginus",
    "Alkaid",
    "Mizar",
    "Alcor",
    "Alioth",
    "Dubhe",
    "Merak",
    "Phecda",
    "Megrez",
    "Polaris",
    "Kochab",
    "Pherkad",
    "Alphecca",
    "Antares",
    "Acrab",
    "Dschubba",
    "Shaula",
    "Lesath",
    "Sargas",
    "Girtab",
    "Alniyat",
    "Zubenelgenubi",
    "Zubeneschamali",
    "Zubenelhakrabi",
    "Rasalhague",
    "Sabik",
    "Yed Prior",
    "Yed Posterior",
    "Cebalrai",
    "Ras Algethi",
    "Kornephoros",
    "Vega",
    "Sheliak",
    "Sulafat",
    "Altair",
    "Tarazed",
    "Alshain",
    "Deneb",
    "Sadr",
    "Albireo",
    "Gienah",
    "Nunki",
    "Kaus Australis",
    "Kaus Media",
    "Kaus Borealis",
    "Ascella",
    "Rukbat",
    "Arkab Prior",
    "Arkab Posterior",
    "Algedi",
    "Dabih",
    "Nashira",
    "Deneb Algedi",
    "Sadalmelik",
    "Sadalsuud",
    "Sadachbia",
    "Skat",
    "Albali",
    "Ancha",
    "Fomalhaut",
    "Achernar",
    "Acamar",
    "Cursa",
    "Zaurak",
    "Rana",
    "Azha",
    "Canopus",
    "Avior",
    "Miaplacidus",
    "Suhail",
    "Naos",
    "Regor",
    "Acrux",
    "Mimosa",
    "Gacrux",
    "Hadar",
    "Rigil Kentaurus",
    "Toliman",
    "Menkent",
    "Alphard",
    "Diphda",
    "Menkar",
    "Mira",
    "Hamal",
    "Sheratan",
    "Mesarthim",
    "Botein",
    "Alrescha",
    "Fumalsamakah",
    "Torcular",
    "Revati",
    "Caph",
    "Schedar",
    "Navi",
    "Ruchbah",
    "Segin",
    "Alderamin",
    "Alfirk",
    "Errai",
    "Eltanin",
    "Rastaban",
    "Thuban",
    "Edasich",
    "Altais",
    "Grumium",
    "Kitalpha",
    "Sualocin",
    "Rotanev",
    "Enif",
    "Matar",
    "Homam",
    "Biham",
    "Ankaa",
    "Alkes",
    "Algorab",
    "Gienah Corvi",
    "Kraz",
    "Minkar",
    "Alchiba",
    "Phact",
    "Wazn"
];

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

const selected = new Set(

    SELECTED_STARS.map(normalizeName)
);

const stars = [];

const found = new Set();

const incomplete = [];

for (const row of rows) {

    const data = Object.fromEntries(

        headers.map((header, index) => [

            header,

            row[index]
        ])
    );

    const name = data.proper?.trim();

    if (!name || data.id === "0") continue;

    const key = normalizeName(name);

    if (!selected.has(key)) continue;

    const raHours = numeric(data.ra);

    const dec = numeric(data.dec);

    const pmra = numeric(data.pmra);

    const pmdec = numeric(data.pmdec);

    const magnitude = numeric(data.mag);

    found.add(key);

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

        incomplete.push(name);

        continue;
    }

    stars.push({

        id: "HYG-" + data.id,

        name,

        aliases: [],

        constellation: data.con || null,

        identifiers: {

            hip: numeric(data.hip),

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

stars.sort(

    (a, b) => a.name.localeCompare(b.name)
);

const missing = SELECTED_STARS.filter(

    name => !found.has(normalizeName(name))
);

const output = {

    source: {

        name: "HYG Database",

        version: "4.1",

        author: "David Nash / Astronexus",

        url: SOURCE,

        license: "CC BY-SA 4.0",

        licenseUrl: LICENSE,

        modifications:

            "Selezione delle stelle e " +

            "conversione RA da ore a gradi."
    },

    units: {

        ra: "degrees",

        dec: "degrees",

        pmra: "mas/year",

        pmdec: "mas/year",

        magnitude: "apparent visual magnitude"
    },

    requested: SELECTED_STARS.length,

    imported: stars.length,

    missing,

    incomplete,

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

console.log("Stelle richieste:", output.requested);

console.log("Stelle importate:", output.imported);

console.log("Nomi non trovati:", missing);

console.log("Dati incompleti:", incomplete);

if (!stars.length) {

    throw new Error(

        "Nessuna stella importata."
    );
}
