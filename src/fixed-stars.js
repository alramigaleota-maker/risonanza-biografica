
import astronomyCatalog from "./data/fixed-stars-astronomy.json";

import {
  findInterpretationByHIP
} from "./fixed-stars-interpretations.js";

export const FIXED_STAR_RULES = Object.freeze({
  maximumOrb: 1,

  natalWeights: Object.freeze({
    Sun: 1,
    Moon: 1,
    Mercury: 0.75,
    Venus: 0.75,
    Mars: 0.75,
    Jupiter: 0.75,
    Saturn: 0.75,
    Uranus: 0.75,
    Neptune: 0.75,
    Pluto: 0.75,
    ASC: 1,
    MC: 1
  })
});

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const ARCSEC = DEG / 3600;
const MAS = ARCSEC / 1000;

const POINT_NAMES = {
  Sun: "Sole",
  Moon: "Luna",
  Mercury: "Mercurio",
  Venus: "Venere",
  Mars: "Marte",
  Jupiter: "Giove",
  Saturn: "Saturno",
  Uranus: "Urano",
  Neptune: "Nettuno",
  Pluto: "Plutone",
  ASC: "Ascendente",
  MC: "Medio Cielo"
};

function normalizeLongitude(value) {
  return ((value % 360) + 360) % 360;
}

function clamp(value, minimum, maximum) {
  return Math.max(
    minimum,
    Math.min(maximum, value)
  );
}

export function angularDistance(a, b) {
  const difference = Math.abs(
    normalizeLongitude(a) -
    normalizeLongitude(b)
  );

  return Math.min(
    difference,
    360 - difference
  );
}

export function julianDate(utc) {
  const milliseconds = new Date(utc).getTime();

  if (!Number.isFinite(milliseconds)) {
    throw new Error(
      "Data astronomica non valida."
    );
  }

  return milliseconds / 86400000 + 2440587.5;
}

// =========================================
// CORREZIONE DEL MOTO PROPRIO
// =========================================

export function applyProperMotion(
  astronomy,
  utc
) {
  const {
    ra,
    dec,
    pmra,
    pmdec
  } = astronomy;

  if (
    ![ra, dec, pmra, pmdec].every(
      Number.isFinite
    )
  ) {
    throw new Error(
      "Coordinate stellari incomplete."
    );
  }

  if (
    astronomy.epoch !== "J2000.0" ||
    ra < 0 ||
    ra >= 360 ||
    Math.abs(dec) > 90
  ) {
    throw new Error(
      "Coordinate o epoca stellare non valide."
    );
  }

  const years =
    (julianDate(utc) - 2451545.0) / 365.25;

  const alpha = ra * DEG;
  const delta = dec * DEG;

  const cosAlpha = Math.cos(alpha);
  const sinAlpha = Math.sin(alpha);
  const cosDelta = Math.cos(delta);
  const sinDelta = Math.sin(delta);

  const motionRA = pmra * MAS * years;
  const motionDEC = pmdec * MAS * years;

  // Vettore della posizione stellare.
  // pmra rappresenta il moto proprio
  // in ascensione retta comprensivo di cos(dec).

  const x =
    cosDelta * cosAlpha -
    motionRA * sinAlpha -
    motionDEC * sinDelta * cosAlpha;

  const y =
    cosDelta * sinAlpha +
    motionRA * cosAlpha -
    motionDEC * sinDelta * sinAlpha;

  const z =
    sinDelta +
    motionDEC * cosDelta;

  const length = Math.hypot(x, y, z);

  return {
    ra: normalizeLongitude(
      Math.atan2(y, x) * RAD
    ),

    dec: Math.asin(
      clamp(z / length, -1, 1)
    ) * RAD
  };
}

// =========================================
// PRECESSIONE DA J2000 ALLA DATA
// Modello IAU 1976
// =========================================

export function precessCoordinates(
  ra,
  dec,
  utc
) {
  const T =
    (julianDate(utc) - 2451545.0) / 36525;

  const T2 = T * T;
  const T3 = T2 * T;

  const zeta = (
    2306.2181 * T +
    0.30188 * T2 +
    0.017998 * T3
  ) * ARCSEC;

  const z = (
    2306.2181 * T +
    1.09468 * T2 +
    0.018203 * T3
  ) * ARCSEC;

  const theta = (
    2004.3109 * T -
    0.42665 * T2 -
    0.041833 * T3
  ) * ARCSEC;

  const alpha = ra * DEG;
  const delta = dec * DEG;

  const A =
    Math.cos(delta) *
    Math.sin(alpha + zeta);

  const B =
    Math.cos(theta) *
    Math.cos(delta) *
    Math.cos(alpha + zeta) -
    Math.sin(theta) *
    Math.sin(delta);

  const C =
    Math.sin(theta) *
    Math.cos(delta) *
    Math.cos(alpha + zeta) +
    Math.cos(theta) *
    Math.sin(delta);

  return {
    ra: normalizeLongitude(
      (Math.atan2(A, B) + z) * RAD
    ),

    dec: Math.asin(
      clamp(C, -1, 1)
    ) * RAD
  };
}

// =========================================
// OBLIQUITA MEDIA DELL'ECLITTICA
// =========================================

export function meanObliquity(utc) {
  const T =
    (julianDate(utc) - 2451545.0) / 36525;

  const seconds =
    84381.448 -
    46.8150 * T -
    0.00059 * T * T +
    0.001813 * T * T * T;

  return seconds / 3600;
}

// =========================================
// CONVERSIONE IN COORDINATE ECLITTICHE
// =========================================

export function equatorialToEcliptic(
  ra,
  dec,
  utc
) {
  const alpha = ra * DEG;
  const delta = dec * DEG;
  const epsilon = meanObliquity(utc) * DEG;

  const x =
    Math.cos(delta) *
    Math.cos(alpha);

  const y =
    Math.cos(delta) *
    Math.sin(alpha) *
    Math.cos(epsilon) +
    Math.sin(delta) *
    Math.sin(epsilon);

  const z =
    Math.sin(delta) *
    Math.cos(epsilon) -
    Math.cos(delta) *
    Math.sin(alpha) *
    Math.sin(epsilon);

  return {
    longitude: normalizeLongitude(
      Math.atan2(y, x) * RAD
    ),

    latitude: Math.asin(
      clamp(z, -1, 1)
    ) * RAD
  };
}

// =========================================
// POSIZIONE STELLARE ALLA NASCITA
// =========================================

export function calculateFixedStarPosition(
  star,
  utc
) {
  const corrected = applyProperMotion(
    star.astronomy,
    utc
  );

  const precessed = precessCoordinates(
    corrected.ra,
    corrected.dec,
    utc
  );

  const ecliptic = equatorialToEcliptic(
    precessed.ra,
    precessed.dec,
    utc
  );

  return {
    id: star.id,
    name: star.name,
    aliases: star.aliases || [],
    constellation: star.constellation,
    identifiers: star.identifiers,

    magnitude:
      star.astronomy.magnitude,

    ra: precessed.ra,
    dec: precessed.dec,

    longitude: ecliptic.longitude,
    latitude: ecliptic.latitude
  };
}

// =========================================
// INTENSITA GEOMETRICA
// =========================================

export function calculateStarIntensity(
  distance
) {
  if (
    !Number.isFinite(distance) ||
    distance < 0 ||
    distance > FIXED_STAR_RULES.maximumOrb
  ) {
    return 0;
  }

  return 100 - 50 * distance;
}

// =========================================
// ESTRAZIONE DEI PUNTI NATALI
// =========================================

function getNatalPoints(chart) {
  const points = [];
  const used = new Set();

  for (const body of chart.bodies || []) {
    if (
      Object.hasOwn(
        FIXED_STAR_RULES.natalWeights,
        body.body
      ) &&
      Number.isFinite(body.lon) &&
      !used.has(body.body)
    ) {
      points.push({
        id: body.body,
        name: POINT_NAMES[body.body],
        longitude: body.lon,

        weight:
          FIXED_STAR_RULES.natalWeights[
            body.body
          ]
      });

      used.add(body.body);
    }
  }

  if (Number.isFinite(chart.angles?.asc)) {
    points.push({
      id: "ASC",
      name: "Ascendente",
      longitude: chart.angles.asc,
      weight: 1
    });
  }

  if (Number.isFinite(chart.angles?.mc)) {
    points.push({
      id: "MC",
      name: "Medio Cielo",
      longitude: chart.angles.mc,
      weight: 1
    });
  }

  return points;
}

// =========================================
// RICERCA DELLE CONGIUNZIONI
// =========================================

export function calculateFixedStarConjunctions(
  chart,
  utc
) {
  julianDate(utc);

  const natalPoints = getNatalPoints(chart);

  const conjunctions = [];
  const skippedStars = [];

  for (const star of astronomyCatalog.stars) {
    let position;

    try {
      position = calculateFixedStarPosition(
        star,
        utc
      );
    } catch (error) {
      skippedStars.push({
        name: star.name,
        reason: error.message
      });

      continue;
    }

    for (const point of natalPoints) {
      const distance = angularDistance(
        position.longitude,
        point.longitude
      );

      if (
        distance >
        FIXED_STAR_RULES.maximumOrb
      ) {
        continue;
      }

      const intensity =
        calculateStarIntensity(distance);

      const weightedIntensity =
        intensity * point.weight;

      const interpretation =
        findInterpretationByHIP(
          star.identifiers?.hip
        );

      conjunctions.push({
        star: position,

        natalPoint: {
          id: point.id,
          name: point.name,
          longitude: point.longitude,
          weight: point.weight
        },

        aspect: "Congiunzione",

        orb: distance,

        intensity,

        weightedIntensity,

        planetaryNature:
          interpretation?.planetaryNature || [],

        generalInterpretations:
          interpretation?.interpretations || [],

        specificInterpretations:
          interpretation?.conjunctions?.[
            point.id
          ] || [],

        divergences:
          interpretation?.divergences || [],

        notes:
          interpretation?.notes || [],

        sources:
          interpretation?.sources || [],

        documentationStatus:
          interpretation?.documentationStatus ||
          "pending"
      });
    }
  }

  conjunctions.sort((a, b) =>
    b.weightedIntensity -
    a.weightedIntensity ||
    a.orb - b.orb ||
    a.star.name.localeCompare(b.star.name)
  );

  return {
    catalogSize: astronomyCatalog.stars.length,

    analyzedNatalPoints: natalPoints.length,

    analyzedStars:
      astronomyCatalog.stars.length -
      skippedStars.length,

    totalConjunctions: conjunctions.length,

    maximumOrb: FIXED_STAR_RULES.maximumOrb,

    coordinateSystem:
      "Longitudine eclittica tropicale media della data",

    conjunctions,

    skippedStars
  };
}

// =========================================
// FORMATTAZIONE DELLE DISTANZE
// =========================================

export function formatStarOrb(distance) {
  if (!Number.isFinite(distance)) {
    return "Non disponibile";
  }

  const totalSeconds = Math.round(
    Math.abs(distance) * 3600
  );

  const degrees = Math.floor(
    totalSeconds / 3600
  );

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60
  );

  const seconds = totalSeconds % 60;

  return (
    degrees + "° " +
    String(minutes).padStart(2, "0") + "′ " +
    String(seconds).padStart(2, "0") + "″"
  );
}

// =========================================
// CONTROLLI INTERNI
// =========================================

export function testFixedStarEngine() {
  const tests = [];

  function check(name, condition) {
    tests.push({
      name,
      passed: Boolean(condition)
    });
  }

  function close(a, b, tolerance = 0.000001) {
    return Math.abs(a - b) <= tolerance;
  }

  check(
    "Congiunzione esatta",
    calculateStarIntensity(0) === 100
  );

  check(
    "Congiunzione a mezzo grado",
    calculateStarIntensity(0.5) === 75
  );

  check(
    "Congiunzione al limite di un grado",
    calculateStarIntensity(1) === 50
  );

  check(
    "Congiunzione fuori tolleranza",
    calculateStarIntensity(1.01) === 0
  );

  check(
    "Congiunzione attraverso zero gradi",
    close(
      angularDistance(359.8, 0.2),
      0.4
    )
  );

  const epoch = "2000-01-01T12:00:00Z";

  const precessed = precessCoordinates(
    120,
    30,
    epoch
  );

  check(
    "Precessione nulla all'epoca J2000",
    close(precessed.ra, 120) &&
    close(precessed.dec, 30)
  );

  const motion = applyProperMotion({
    epoch: "J2000.0",
    ra: 120,
    dec: 30,
    pmra: 100,
    pmdec: 50
  }, epoch);

  check(
    "Moto proprio nullo all'epoca J2000",
    close(motion.ra, 120) &&
    close(motion.dec, 30)
  );

  const origin = equatorialToEcliptic(
    0,
    0,
    epoch
  );

  check(
    "Origine delle coordinate eclittiche",
    close(origin.longitude, 0) &&
    close(origin.latitude, 0)
  );

  check(
    "Catalogo astronomico disponibile",
    astronomyCatalog.stars.length > 0
  );

  return {
    total: tests.length,

    passed:
      tests.filter(test => test.passed).length,

    failed:
      tests.filter(test => !test.passed).length,

    tests
  };
}
