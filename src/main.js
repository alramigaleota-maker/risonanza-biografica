
import { natalChart } from "@zodiacs/engine";
import { useDe440 } from "@zodiacs/engine/de440/pack";
import {
    resolveBirth,
    prepareLocalTime
} from "@zodiacs/engine/geo";

const app = document.getElementById("app");

async function initialize() {
    try {
        useDe440();

        const date = "1975-12-21";
        const time = "21:55";
        const timeZone = "Europe/Rome";

        await prepareLocalTime(date, timeZone);

        const birth = resolveBirth({
            date,
            time,
            timeZone,
            latitude: 40.836,
            longitude: 17.360,
            houseSystem: "placidus"
        });

        const chart = natalChart(birth);

        app.innerHTML = `
            <h2>Verifica del tema natale</h2>
            <p>Data: 21 dicembre 1975</p>
            <p>Ora locale: 21:55</p>
            <p>Località: Fasano, Italia</p>
            <p>Fuso orario: Europe/Rome</p>

            <h3>Conversione dell'ora di nascita</h3>
            <pre id="birth"></pre>

            <h3>Effemeridi</h3>
            <pre id="ephemeris"></pre>

            <h3>Posizioni planetarie</h3>
            <pre id="planets"></pre>

            <h3>Angoli del tema natale</h3>
            <pre id="angles"></pre>

            <h3>Case astrologiche</h3>
            <pre id="houses"></pre>

            <h3>Segnalazioni</h3>
            <pre id="flags"></pre>
        `;

        function show(id, data) {
            document.getElementById(id).textContent =
                JSON.stringify(data ?? null, null, 2);
        }

        show("birth", birth);
        show("ephemeris", chart.ephemeris);
        show("planets", chart.bodies);
        show("angles", chart.angles);
        show("houses", chart.houses);
        show("flags", chart.flags);

    } catch (error) {
        app.textContent = "Errore: " + error.message;
        console.error(error);
    }
}

initialize();
