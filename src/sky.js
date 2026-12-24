
// PROTOCOLLO DI RISONANZA BIOGRAFICA
// Ideato da Giuseppe Galeota
//
// Modulo di rappresentazione del cielo astronomico.
// Precessione da J2000 all'epoca di nascita.
// Conversione equatoriale-eclittica.

import { loadSkyData } from "./sky-data.js";

const NS = "http://www.w3.org/2000/svg";

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

function normalize(value) {
    return ((value % 360) + 360) % 360;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function element(tag, attributes = {}) {

    const node =
        document.createElementNS(NS, tag);

    Object.entries(attributes).forEach(
        ([key, value]) => {
            node.setAttribute(key, value);
        }
    );

    return node;
}

// DATA GIULIANA

export function julianDate(utc) {

    const timestamp = new Date(utc).getTime();

    if (!Number.isFinite(timestamp)) {

        throw new Error(
            "Data astronomica non valida."
        );
    }

    return timestamp / 86400000 + 2440587.5;
}

// SECOLI GIULIANI DA J2000

function julianCenturies(utc) {

    return (
        julianDate(utc) - 2451545.0
    ) / 36525;
}

// PRECESSIONE DELLE COORDINATE EQUATORIALI
// Modello IAU 1976

export function precessJ2000(ra, dec, utc) {

    const T = julianCenturies(utc);

    const zeta = (
        2306.2181 * T +
        0.30188 * T ** 2 +
        0.017998 * T ** 3
    ) / 3600 * RAD;

    const z = (
        2306.2181 * T +
        1.09468 * T ** 2 +
        0.018203 * T ** 3
    ) / 3600 * RAD;

    const theta = (
        2004.3109 * T -
        0.42665 * T ** 2 -
        0.041833 * T ** 3
    ) / 3600 * RAD;

    const alpha = ra * RAD;
    const delta = dec * RAD;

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

        ra: normalize(
            (Math.atan2(A, B) + z) * DEG
        ),

        dec: Math.asin(
            clamp(C, -1, 1)
        ) * DEG
    };
}

// OBLIQUITA MEDIA DELL'ECLITTICA

export function meanObliquity(utc) {

    const T = julianCenturies(utc);

    return (
        84381.448 -
        46.8150 * T -
        0.00059 * T ** 2 +
        0.001813 * T ** 3
    ) / 3600;
}

// CONVERSIONE EQUATORIALE-ECLITTICA

export function equatorialToEcliptic(
    ra,
    dec,
    utc
) {

    const alpha = ra * RAD;
    const delta = dec * RAD;

    const epsilon =
        meanObliquity(utc) * RAD;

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

        longitude: normalize(
            Math.atan2(y, x) * DEG
        ),

        latitude: Math.asin(
            clamp(z, -1, 1)
        ) * DEG
    };
}

// POSIZIONE STELLARE ALL'EPOCA DI NASCITA

export function stellarPosition(
    ra,
    dec,
    utc
) {

    const corrected =
        precessJ2000(ra, dec, utc);

    return equatorialToEcliptic(
        corrected.ra,
        corrected.dec,
        utc
    );
}

// PROIEZIONE GRAFICA DEL CIELO

export async function renderSky(
    svg,
    utc,
    asc = 0
) {

    const data = await loadSkyData();

    const center = 500;

    const layer = element("g", {

        "data-layer": "astronomical-sky",

        "pointer-events": "none"
    });

    function project(longitude, latitude) {

        const angle =
            (180 - longitude + asc) * RAD;

        const radius =
            345 - latitude * 3.5;

        return {

            x: center +
                radius * Math.cos(angle),

            y: center +
                radius * Math.sin(angle)
        };
    }

    // LIMITAZIONE DEL CIELO AL DISCO

    const clipId =
        "sky-clip-" +
        Math.random().toString(36).slice(2);

    const defs = element("defs");

    const clip = element("clipPath", {
        id: clipId
    });

    clip.appendChild(element("circle", {

        cx: center,

        cy: center,

        r: 440
    }));

    defs.appendChild(clip);

    layer.appendChild(defs);

    const sky = element("g", {

        "clip-path": `url(#${clipId})`
    });

    layer.appendChild(sky);

    // FIGURE DELLE COSTELLAZIONI

    const constellationLayer = element("g", {

        fill: "none",

        stroke: "#a6abb3",

        "stroke-width": 1,

        opacity: 0.40,

        "stroke-linecap": "round",

        "stroke-linejoin": "round"
    });

    for (const constellation of data.constellations) {

        for (const segment of constellation.lines) {

            const points = segment.map(star => {

                const position = stellarPosition(

                    star.ra,

                    star.dec,

                    utc
                );

                return project(

                    position.longitude,

                    position.latitude
                );
            });

            if (points.length < 2) continue;

            const path = points.map(
                (p, index) =>
                    `${index === 0 ? "M" : "L"}` +
                    `${p.x.toFixed(2)},` +
                    `${p.y.toFixed(2)}`
            ).join(" ");

            constellationLayer.appendChild(

                element("path", { d: path })
            );
        }
    }

    sky.appendChild(constellationLayer);

    // STELLE DEL CATALOGO

    const starLayer = element("g", {

        fill: "#64748b"
    });

    let visibleStars = 0;

    for (const star of data.stars) {

        const position = stellarPosition(

            star.ra,

            star.dec,

            utc
        );

        const p = project(

            position.longitude,

            position.latitude
        );

        const distanceFromCenter = Math.hypot(

            p.x - center,

            p.y - center
        );

        if (distanceFromCenter > 440) {

            continue;
        }

        const radius = clamp(

            1.8 * Math.pow(
                10,
                -0.2 * star.magnitude
            ),

            0.45,

            4
        );

        const opacity = clamp(

            0.55 - star.magnitude * 0.06,

            0.12,

            0.65
        );

        starLayer.appendChild(

            element("circle", {

                cx: p.x.toFixed(2),

                cy: p.y.toFixed(2),

                r: radius.toFixed(2),

                opacity: opacity.toFixed(2)
            })
        );

        visibleStars++;
    }

    sky.appendChild(starLayer);

    // SOSTITUZIONE DI EVENTUALI LIVELLI PRECEDENTI

    svg.querySelector(
        '[data-layer="astronomical-sky"]'
    )?.remove();

    // INSERIMENTO DIETRO IL TEMA TROPICALE

    svg.insertBefore(
        layer,
        svg.firstChild
    );

    return {

        catalogStars: data.stars.length,

        visibleStars,

        constellations:
            data.constellations.length,

        source: data.source,

        epoch: utc
    };
}
