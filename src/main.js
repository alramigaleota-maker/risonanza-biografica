
import { natalChart } from "@zodiacs/engine";
import { useDe440 } from "@zodiacs/engine/de440/pack";

const app = document.getElementById("app");

try {
    useDe440();

    const chart = natalChart({
        utc: "2000-01-01T12:00:00Z",
        latitude: 51.4779,
        longitude: -0.0015,
        houseSystem: "placidus"
    });

    app.innerHTML = `
        <h2>Verifica del calcolo astronomico</h2>

        <p>Data di prova: 1 gennaio 2000</p>
        <p>Ora UTC: 12:00</p>
        <p>Località: Greenwich</p>
        <p>Domificazione richiesta: Placidus</p>

        <h3>Effemeridi utilizzate</h3>
        <pre id="ephemeris"></pre>

        <h3>Posizioni planetarie</h3>
        <pre id="planets"></pre>

        <h3>Ascendente e Medio Cielo</h3>
        <pre id="angles"></pre>

        <h3>Case astrologiche</h3>
        <pre id="houses"></pre>

        <h3>Segnalazioni del motore</h3>
        <pre id="flags"></pre>
    `;

    function show(id, data) {
        document.getElementById(id).textContent =
            JSON.stringify(data ?? null, null, 2);
    }

    show("ephemeris", chart.ephemeris);

    show("planets", chart.bodies.map(p => ({
        pianeta: p.body,
        longitudine: p.lon,
        segno: p.sign
    })));

    show("angles", chart.angles);
    show("houses", chart.houses);
    show("flags", chart.flags);

    console.log("Tema natale:", chart);

} catch (error) {
    app.textContent = "Errore di calcolo: " + error.message;
    console.error(error);
}
