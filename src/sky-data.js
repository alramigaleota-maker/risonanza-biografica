
// PROTOCOLLO DI RISONANZA BIOGRAFICA
// Ideato da Giuseppe Galeota
//
// Catalogo astronomico:
// D3-Celestial - Olaf Frohn
// https://github.com/ofrohn/d3-celestial
// Licenza BSD 3-Clause
//
// Catalogo stellare originale:
// XHIP - Extended Hipparcos Compilation
// Anderson e Francis, 2012
//
// Coordinate equatoriali J2000.

const BASE_URL =
    "https://raw.githubusercontent.com/" +
    "ofrohn/d3-celestial/master/data/";

export const SKY_SOURCE = {
    name: "D3-Celestial",
    author: "Olaf Frohn",
    catalog: "XHIP",
    epoch: "J2000.0",
    license: "BSD-3-Clause",
    website: "https://github.com/ofrohn/d3-celestial",
    licenseUrl:
        "https://github.com/ofrohn/d3-celestial/blob/master/LICENSE"
};

let catalogPromise = null;

async function loadJSON(filename) {

    const response = await fetch(
        BASE_URL + filename
    );

    if (!response.ok) {

        throw new Error(
            "Impossibile caricare il catalogo: " +
            filename
        );
    }

    const data = await response.json();

    if (!Array.isArray(data.features)) {

        throw new Error(
            "Formato astronomico non valido: " +
            filename
        );
    }

    return data.features;
}

function normalize(value) {

    return ((value % 360) + 360) % 360;
}

export function loadSkyData() {

    if (!catalogPromise) {

        catalogPromise = Promise.all([

            loadJSON("stars.6.json"),

            loadJSON("constellations.lines.json"),

            loadJSON("constellations.json")

        ]).then(([

            starFeatures,

            lineFeatures,

            constellationFeatures

        ]) => {

            const stars = starFeatures

                .filter(feature =>
                    feature.geometry?.type === "Point" &&
                    Number.isFinite(
                        feature.properties?.mag
                    )
                )

                .map(feature => {

                    const [ra, dec] =
                        feature.geometry.coordinates;

                    return {

                        id: feature.id,

                        ra: normalize(ra),

                        dec: dec,

                        magnitude:
                            feature.properties.mag,

                        colorIndex:
                            feature.properties.bv ?? null
                    };
                })

                .filter(star =>
                    Number.isFinite(star.ra) &&
                    Number.isFinite(star.dec)
                );

            const constellations = lineFeatures

                .filter(feature =>
                    feature.geometry?.type ===
                    "MultiLineString"
                )

                .map(feature => ({

                    id: feature.id,

                    lines:
                        feature.geometry.coordinates.map(
                            segment =>
                                segment.map(([ra, dec]) => ({
                                    ra: normalize(ra),
                                    dec: dec
                                }))
                        )
                }));

            const labels = constellationFeatures

                .filter(feature =>
                    feature.geometry?.type === "Point"
                )

                .map(feature => {

                    const [ra, dec] =
                        feature.geometry.coordinates;

                    return {

                        id: feature.id,

                        name:
                            feature.properties?.it ||
                            feature.properties?.name ||
                            feature.id,

                        ra: normalize(ra),

                        dec: dec
                    };
                });

            if (
                !stars.length ||
                !constellations.length
            ) {

                throw new Error(
                    "Il catalogo astronomico è incompleto."
                );
            }

            return {

                source: SKY_SOURCE,

                stars,

                constellations,

                labels
            };

        }).catch(error => {

            catalogPromise = null;

            throw error;
        });
    }

    return catalogPromise;
}
