
// PROTOCOLLO DI RISONANZA BIOGRAFICA
// Ideato da Giuseppe Galeota
//
// DATABASE DELLE STELLE FISSE

export const FIXED_STAR_SETTINGS = {

    maximumOrb: 1,

    aspect: "conjunction",

    coordinateSystem: "ecliptic",

    zodiac: "tropical",

    correctPrecession: true,

    correctProperMotion: true,

    minimumIntensity: 50,

    maximumIntensity: 100,

    useParans: false,

    useInMundo: false,

    natalWeights: {

        Sun: 1.00,
        Moon: 1.00,
        Mercury: 0.75,
        Venus: 0.75,
        Mars: 0.75,
        Jupiter: 0.75,
        Saturn: 0.75,
        Uranus: 0.75,
        Neptune: 0.75,
        Pluto: 0.75,
        ASC: 1.00,
        MC: 1.00
    }
};

// FONTE ASTRONOMICA

export const ASTRONOMICAL_SOURCE = {

    name: "HYG Database",

    version: "4.1",

    author: "David Nash / Astronexus",

    epoch: "J2000.0",

    license: "CC BY-SA 4.0",

    licenseUrl:
        "https://creativecommons.org/licenses/by-sa/4.0/",

    repository:
        "https://github.com/astronexus/HYG-Database",

    currentRepository:
        "https://codeberg.org/astronexus/hyg",

    identifiers: [

        "HIP",
        "HD",
        "HR"
    ],

    requiredFields: [

        "ra",
        "dec",
        "pmra",
        "pmdec",
        "mag"
    ]
};

// FONTI ASTROLOGICHE

export const ASTROLOGICAL_SOURCES = {

    ptolemy: {

        author: "Claudio Tolomeo",

        title: "Tetrabiblos",

        year: null,

        period: "II secolo"
    },

    anonymous379: {

        author: "Anonimo del 379",

        title:
            "Trattato sulle stelle fisse brillanti",

        year: 379
    },

    lilly: {

        author: "William Lilly",

        title: "Christian Astrology",

        year: 1647
    },

    robson: {

        author: "Vivian E. Robson",

        title:
            "The Fixed Stars and Constellations in Astrology",

        year: 1923
    },

    ebertin: {

        author: "Reinhold Ebertin",

        title:
            "Fixed Stars and Their Interpretation"
    },

    brady: {

        author: "Bernadette Brady",

        title:
            "Brady's Book of Fixed Stars",

        year: 1998
    },

    rosenberg: {

        author: "Diana K. Rosenberg",

        title:
            "Secrets of the Ancient Skies",

        year: 2012
    }
};

// STRUTTURA DELLE SCHEDE STELLARI

export function createStarRecord({

    id,

    name,

    aliases = [],

    constellation = null,

    identifiers = {},

    astronomy = {},

    planetaryNature = [],

    interpretations = [],

    conjunctions = {},

    sources = []

}) {

    if (!id || !name) {

        throw new Error(
            "Identificativo o nome della stella mancante."
        );
    }

    return {

        id,

        name,

        aliases,

        constellation,

        identifiers: {

            hip: identifiers.hip ?? null,

            hd: identifiers.hd ?? null,

            hr: identifiers.hr ?? null
        },

        astronomy: {

            epoch: astronomy.epoch ?? null,

            ra: astronomy.ra ?? null,

            dec: astronomy.dec ?? null,

            pmra: astronomy.pmra ?? null,

            pmdec: astronomy.pmdec ?? null,

            magnitude:
                astronomy.magnitude ?? null
        },

        planetaryNature,

        interpretations,

        conjunctions: {

            Sun: conjunctions.Sun ?? [],

            Moon: conjunctions.Moon ?? [],

            Mercury: conjunctions.Mercury ?? [],

            Venus: conjunctions.Venus ?? [],

            Mars: conjunctions.Mars ?? [],

            Jupiter: conjunctions.Jupiter ?? [],

            Saturn: conjunctions.Saturn ?? [],

            Uranus: conjunctions.Uranus ?? [],

            Neptune: conjunctions.Neptune ?? [],

            Pluto: conjunctions.Pluto ?? [],

            ASC: conjunctions.ASC ?? [],

            MC: conjunctions.MC ?? []
        },

        sources
    };
}

// DATABASE DELLE STELLE DOCUMENTATE
// Da popolare dopo la verifica delle fonti.

export const FIXED_STARS = [];

// CONTROLLO DELLA COMPLETEZZA ASTRONOMICA

export function hasCompleteAstronomy(star) {

    const data = star.astronomy;

    if (!data) return false;

    return (

        data.epoch === "J2000.0" &&

        Number.isFinite(data.ra) &&

        data.ra >= 0 &&

        data.ra < 360 &&

        Number.isFinite(data.dec) &&

        data.dec >= -90 &&

        data.dec <= 90 &&

        Number.isFinite(data.pmra) &&

        Number.isFinite(data.pmdec) &&

        Number.isFinite(data.magnitude)
    );
}

// RICERCA DELLE STELLE

export function findFixedStar(name) {

    const query = String(name)

        .trim()

        .toLowerCase();

    return FIXED_STARS.find(star =>

        star.name.toLowerCase() === query ||

        star.aliases.some(alias =>

            alias.toLowerCase() === query
        )

    ) ?? null;
}

// INTENSITA GEOMETRICA DELLA CONGIUNZIONE

export function fixedStarIntensity(distance) {

    if (

        !Number.isFinite(distance) ||

        distance < 0 ||

        distance > FIXED_STAR_SETTINGS.maximumOrb

    ) {

        return 0;
    }

    return 100 - 50 * distance;
}

// PESO DEL PUNTO NATALE

export function fixedStarNatalWeight(point) {

    return FIXED_STAR_SETTINGS
        .natalWeights[point] ?? 0;
}
