

const NS = "http://www.w3.org/2000/svg";

const ZODIAC = [
    "♈", "♉", "♊", "♋", "♌", "♍",
    "♎", "♏", "♐", "♑", "♒", "♓"
];

const PLANETS = {
    Sun: ["☉", "Sole"],
    Moon: ["☽", "Luna"],
    Mercury: ["☿", "Mercurio"],
    Venus: ["♀", "Venere"],
    Mars: ["♂", "Marte"],
    Jupiter: ["♃", "Giove"],
    Saturn: ["♄", "Saturno"],
    Uranus: ["♅", "Urano"],
    Neptune: ["♆", "Nettuno"],
    Pluto: ["♇", "Plutone"]
};

const ASPECTS = [
    {
        name: "Congiunzione",
        angle: 0,
        orb: 10,
        type: "neutral"
    },
    {
        name: "Semisestile",
        angle: 30,
        orb: 2,
        type: "positive"
    },
    {
        name: "Semiquadrato",
        angle: 45,
        orb: 2,
        type: "negative"
    },
    {
        name: "Sestile",
        angle: 60,
        orb: 4,
        type: "positive"
    },
    {
        name: "Quadrato",
        angle: 90,
        orb: 6,
        type: "negative"
    },
    {
        name: "Trigono",
        angle: 120,
        orb: 8,
        type: "positive"
    },
    {
        name: "Sesquiquadrato",
        angle: 135,
        orb: 2,
        type: "negative"
    },
    {
        name: "Opposizione",
        angle: 180,
        orb: 10,
        type: "negative"
    }
];

function normalize(value) {
    return ((value % 360) + 360) % 360;
}

function distance(a, b) {
    const d = Math.abs(
        normalize(a) - normalize(b)
    );

    return Math.min(d, 360 - d);
}

function element(tag, attributes = {}, text = "") {

    const node = document.createElementNS(NS, tag);

    Object.entries(attributes).forEach(([key, value]) => {
        node.setAttribute(key, value);
    });

    if (text !== "") {
        node.textContent = text;
    }

    return node;
}

export function renderNatalChart(chart, container) {

    const size = 1000;
    const center = 500;

    const validHouses =
        chart.houses?.system === "placidus" &&
        chart.houses?.cusps?.length === 12 &&
        chart.houses.cusps.every(Number.isFinite) &&
        Number.isFinite(chart.angles?.asc) &&
        Number.isFinite(chart.angles?.mc) &&
        !(chart.flags || []).length;

    const asc = validHouses
        ? chart.angles.asc
        : 0;

    const planets = chart.bodies.filter(
        p => PLANETS[p.body] &&
        Number.isFinite(p.lon)
    );

    const svg = element("svg", {
        viewBox: `0 0 ${size} ${size}`,
        width: "100%",
        role: "img",
        "aria-label": "Tema natale tropicale",
        style:
            "display:block;" +
            "max-width:500px;" +
            "height:auto;" +
            "margin:auto;" +
            "background:white"
    });

    function point(longitude, radius) {

        const angle =
            (180 - longitude + asc) *
            Math.PI / 180;

        return {
            x: center + radius * Math.cos(angle),
            y: center + radius * Math.sin(angle)
        };
    }

    function circle(radius, width = 1) {

        svg.appendChild(element("circle", {
            cx: center,
            cy: center,
            r: radius,
            fill: "none",
            stroke: "#111111",
            "stroke-width": width
        }));
    }

    function line(a, b, color, width, dash = "") {

        svg.appendChild(element("line", {
            x1: a.x,
            y1: a.y,
            x2: b.x,
            y2: b.y,
            stroke: color,
            "stroke-width": width,
            "stroke-dasharray": dash
        }));
    }

    function label(
        longitude,
        radius,
        text,
        fontSize,
        color
    ) {

        const p = point(longitude, radius);

        svg.appendChild(element("text", {
            x: p.x,
            y: p.y,
            fill: color,
            "font-size": fontSize,
            "text-anchor": "middle",
            "dominant-baseline": "central",
            "font-family":
                "Arial, Segoe UI Symbol, sans-serif"
        }, text));
    }

    // CIRCONFERENZE DEL TEMA NATALE

    circle(440, 2);
    circle(405);
    circle(345);
    circle(290);
    circle(245);

    // SCALA COMPLETA DEI 360 GRADI

    for (let degree = 0; degree < 360; degree++) {

        const length =
            degree % 30 === 0 ? 20 :
            degree % 10 === 0 ? 14 :
            degree % 5 === 0 ? 9 : 5;

        line(
            point(degree, 440),
            point(degree, 440 - length),
            "#111111",
            degree % 10 === 0 ? 1.5 : 0.6
        );

        if (degree % 10 === 0) {

            label(
                degree,
                460,
                degree + "°",
                12,
                "#222222"
            );
        }
    }

    // DODICI SEGNI TROPICALI

    for (let i = 0; i < 12; i++) {

        const longitude = i * 30;

        line(
            point(longitude, 405),
            point(longitude, 345),
            "#111111",
            1.5
        );

        label(
            longitude + 15,
            375,
            ZODIAC[i],
            34,
            "#111111"
        );
    }

    // DODICI CASE PLACIDUS

    if (validHouses) {

        const cusps = chart.houses.cusps;

        cusps.forEach((cusp, index) => {

            line(
                point(cusp, 345),
                point(cusp, 245),
                "#111111",
                1.2
            );

            const next =
                cusps[(index + 1) % 12];

            const middle = normalize(
                cusp + normalize(next - cusp) / 2
            );

            label(
                middle,
                267,
                String(index + 1),
                18,
                "#111111"
            );
        });

        label(
            chart.angles.asc,
            482,
            "ASC",
            16,
            "#111111"
        );

        label(
            chart.angles.mc,
            482,
            "MC",
            16,
            "#111111"
        );
    }

    // PUNTI DA CONSIDERARE NEGLI ASPETTI

    const aspectPoints = planets.map(planet => ({
        name: PLANETS[planet.body][1],
        lon: planet.lon,
        isAngle: false
    }));

    // AGGIUNTA ASCENDENTE E MEDIO CIELO

    if (validHouses) {

        aspectPoints.push(
            {
                name: "Ascendente",
                lon: chart.angles.asc,
                isAngle: true
            },
            {
                name: "Medio Cielo",
                lon: chart.angles.mc,
                isAngle: true
            }
        );
    }

    // INDIVIDUAZIONE DEGLI ASPETTI NATALI

    const aspects = [];

    for (let i = 0; i < aspectPoints.length; i++) {

        for (
            let j = i + 1;
            j < aspectPoints.length;
            j++
        ) {

            const a = aspectPoints[i];
            const b = aspectPoints[j];

            // Esclude gli aspetti ASC-MC

            if (a.isAngle && b.isAngle) {
                continue;
            }

            const separation =
                distance(a.lon, b.lon);

            for (const aspect of ASPECTS) {

                const deviation = Math.abs(
                    separation - aspect.angle
                );

                if (deviation > aspect.orb) {
                    continue;
                }

                const strength =
                    100 -
                    50 * deviation / aspect.orb;

                aspects.push({
                    first: a.name,
                    second: b.name,
                    name: aspect.name,
                    angle: aspect.angle,
                    type: aspect.type,
                    strength
                });

                // LINEE DEGLI ASPETTI

                if (aspect.type !== "neutral") {

                    const positive =
                        aspect.type === "positive";

                    line(
                        point(a.lon, 245),
                        point(b.lon, 245),
                        positive
                            ? "#287bc1"
                            : "#c62828",
                        1 + strength / 100,
                        positive ? "" : "7 5"
                    );
                }
            }
        }
    }

    // POSIZIONI DEI PIANETI

    const occupied = [];

    planets
        .slice()
        .sort(
            (a, b) =>
                normalize(a.lon) -
                normalize(b.lon)
        )
        .forEach(planet => {

            let radius = 325;

            while (
                occupied.some(other =>
                    other.radius === radius &&
                    distance(
                        other.lon,
                        planet.lon
                    ) < 6
                ) &&
                radius > 265
            ) {
                radius -= 30;
            }

            occupied.push({
                lon: planet.lon,
                radius
            });

            line(
                point(planet.lon, 345),
                point(planet.lon, 337),
                "#111111",
                1.5
            );

            label(
                planet.lon,
                radius,
                PLANETS[planet.body][0],
                28,
                "#111111"
            );
        });

    container.appendChild(svg);

    // ORDINAMENTO DEGLI ASPETTI
    // PRECEDENZA ALLE CONGIUNZIONI

    aspects.sort((a, b) => {

        if (a.angle === 0 && b.angle !== 0) {
            return -1;
        }

        if (b.angle === 0 && a.angle !== 0) {
            return 1;
        }

        return b.strength - a.strength;
    });

    // BARRE DI INTENSITA DEGLI ASPETTI

    const heading = document.createElement("h3");

    heading.textContent =
        "Intensità degli aspetti natali";

    container.appendChild(heading);

    const list = document.createElement("div");

    list.style.cssText =
        "max-width:850px;margin:20px auto";

    aspects.forEach(aspect => {

        const row = document.createElement("div");

        row.style.marginBottom = "15px";

        const title = document.createElement("div");

        title.style.cssText =
            "display:flex;" +
            "justify-content:space-between;" +
            "gap:10px;" +
            "font-size:14px;" +
            "margin-bottom:5px";

        const description =
            document.createElement("span");

        description.textContent =
            `${aspect.first} – ` +
            `${aspect.name} – ` +
            `${aspect.second}`;

        const percentage =
            document.createElement("strong");

        percentage.textContent =
            aspect.strength.toFixed(1) + "%";

        title.append(description, percentage);

        const track =
            document.createElement("div");

        track.style.cssText =
            "height:10px;" +
            "background:#eeeeee;" +
            "border-radius:5px;" +
            "overflow:hidden";

        const bar =
            document.createElement("div");

        const color =
            aspect.type === "positive"
                ? "#287bc1"
                : aspect.type === "negative"
                    ? "#c62828"
                    : "#777777";

        bar.style.cssText =
            `height:100%;` +
            `width:${aspect.strength}%;` +
            `background:${color}`;

        track.appendChild(bar);

        row.append(title, track);

        list.appendChild(row);
    });

    container.appendChild(list);

    // AVVISO IN CASO DI CASE NON DISPONIBILI

    if (!validHouses) {

        const warning =
            document.createElement("p");

        warning.textContent =
            "Case Placidus non disponibili " +
            "per questi dati. " +
            "Gli aspetti all'Ascendente e al " +
            "Medio Cielo non vengono calcolati.";

        container.appendChild(warning);
    }

    return aspects;
}
