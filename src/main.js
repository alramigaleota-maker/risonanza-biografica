

import { natalChart } from "@zodiacs/engine";

import {
  useDe440
} from "@zodiacs/engine/de440/pack";

import {
  resolveBirth,
  prepareLocalTime
} from "@zodiacs/engine/geo";

import {
  renderNatalChart
} from "./chart.js";

import {
  renderFixedStars
} from "./fixed-stars-view.js";

import { calculateAstronomicalICPN } from "./transits.js";
import { renderForecastChart } from "./forecast-chart.js";
import { testICPN } from "./icpn.js";
import { mountICPNLaboratory } from "./icpn-laboratory-view.js";

useDe440();

function mountICPN(chart, date, parent) {
  const panel = document.createElement("section");
  parent.appendChild(panel);
  const heading = document.createElement("h2");
  heading.textContent = "Indice ciclico natale (ICPN)";
  panel.appendChild(heading);
  const info = document.createElement("p");
  panel.appendChild(info);
  if (!hasValidHouses(chart)) {
    info.textContent = "ICPN non disponibile: domificazione Placidus non verificata.";
    return;
  }
  const today = new Date();
  const end = new Date(Date.UTC(today.getFullYear()+10, today.getMonth(), today.getDate()));
  if (end.getUTCMonth() !== today.getMonth()) end.setUTCDate(0);
  const endDate = end.toISOString().slice(0,10);
  info.textContent = "Calcolo giornaliero dal " + date.split("-").reverse().join("/") + " al " + endDate.split("-").reverse().join("/") + ". Campionamento alle 12:00 UTC.";
  const button = document.createElement("button");
  button.textContent = "Calcola indice ciclico natale";
  button.type = "button";
  panel.appendChild(button);
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.textContent = "Annulla";
  cancel.hidden = true;
  panel.appendChild(cancel);
  const progress = document.createElement("progress");
  progress.hidden = true;
  panel.appendChild(progress);
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  panel.appendChild(status);
  const output = document.createElement("div");
  panel.appendChild(output);
  let controller;
  cancel.onclick = () => controller?.abort();
  button.onclick = async () => {
    controller = new AbortController();
    button.disabled = true;
    cancel.hidden = false;
    progress.hidden = false;
    progress.value = 0;
    output.replaceChildren();
    status.textContent = "Calcolo in corso...";
    const observer = new MutationObserver(() => {
      if (!panel.isConnected) controller.abort();
    });
    observer.observe(parent, {childList:true, subtree:true});
    try {
      testICPN();
      const series = await calculateAstronomicalICPN({
        chart, startDate:date, endDate, signal:controller.signal,
        onProgress: ({completed,total}) => {
          progress.max = total;
          progress.value = completed;
          status.textContent = `Calcolo: ${completed} / ${total} giorni (${Math.round(completed/total*100)}%)`;
        }
      });
      if (controller.signal.aborted || !panel.isConnected) return;
      renderForecastChart(series, output, {title:"Andamento dell’indice ciclico natale"});
      status.textContent = "Calcolo completato: " + series.length + " giorni.";
      button.textContent = "Ricalcola indice";
    } catch (error) {
      status.textContent = controller.signal.aborted ? "Calcolo annullato." : "Errore ICPN: " + error.message;
      console.error(error);
    } finally {
      observer.disconnect();
      button.disabled = false;
      cancel.hidden = true;
      progress.hidden = true;
    }
  };
}


const app = document.getElementById("app");

app.innerHTML = `
<style>

.birth-panel {
  max-width: 650px;
  margin: 30px auto;
  padding: 25px;
  border: 1px solid #dddddd;
  border-radius: 12px;
}

.birth-panel label {
  display: block;
  font-weight: bold;
  margin-top: 18px;
  margin-bottom: 7px;
}

.birth-panel input,
.birth-panel select,
.birth-panel button {
  box-sizing: border-box;
  width: 100%;
  padding: 12px;
  font-size: 16px;
  border: 1px solid #cccccc;
  border-radius: 6px;
}

.birth-panel button {
  background: #173c70;
  color: white;
  cursor: pointer;
  margin-top: 15px;
}

.birth-panel button:disabled {
  opacity: 0.5;
  cursor: default;
}

.result-panel {
  max-width: 950px;
  margin: 30px auto;
}

.result-panel table {
  width: 100%;
  border-collapse: collapse;
}

.result-panel td,
.result-panel th {
  padding: 10px;
  border-bottom: 1px solid #dddddd;
  text-align: left;
}

.result-panel h2 {
  color: #173c70;
}

#message {
  line-height: 1.5;
}

.geocoding-credit {
  font-size: 12px;
  color: #666666;
  margin-top: 15px;
}

@media (max-width: 600px) {
  .birth-panel {
    padding: 15px;
  }

  .result-panel td,
  .result-panel th {
    padding: 7px;
    font-size: 13px;
  }
}

</style>

<section class="birth-panel">

  <h2>Dati di nascita</h2>

  <label for="birthDate">
    Data di nascita
  </label>

  <input
    id="birthDate"
    type="date"
  >

  <label for="birthTime">
    Ora di nascita
  </label>

  <input
    id="birthTime"
    type="time"
  >

  <label for="birthCity">
    Città di nascita
  </label>

  <input
    id="birthCity"
    type="text"
    placeholder="Inserisci il nome della città"
  >

  <button id="searchCity">
    Cerca città
  </button>

  <label for="cityResults">
    Seleziona la località
  </label>

  <select id="cityResults" disabled>
    <option value="">
      Cerca prima la città
    </option>
  </select>

  <button id="calculate" disabled>
    Calcola il tema natale
  </button>

  <p id="message" role="status"></p>

  <p class="geocoding-credit">
    Ricerca geografica:
    <a
      href="https://open-meteo.com/"
      target="_blank"
      rel="noopener noreferrer"
    >Open-Meteo</a>
    / GeoNames.
  </p>

</section>

<section
  id="results"
  class="result-panel"
></section>
`;

const get = id =>
  document.getElementById(id);

let cities = [];
let calculating = false;
let searching = false;

const signs = [
  "Ariete",
  "Toro",
  "Gemelli",
  "Cancro",
  "Leone",
  "Vergine",
  "Bilancia",
  "Scorpione",
  "Sagittario",
  "Capricorno",
  "Acquario",
  "Pesci"
];

const planetNames = {
  Sun: "Sole",
  Moon: "Luna",
  Mercury: "Mercurio",
  Venus: "Venere",
  Mars: "Marte",
  Jupiter: "Giove",
  Saturn: "Saturno",
  Uranus: "Urano",
  Neptune: "Nettuno",
  Pluto: "Plutone"
};

// =========================================
// FORMATTAZIONE DELLE POSIZIONI
// =========================================

function zodiacPosition(longitude) {

  if (!Number.isFinite(longitude)) {
    return "Non disponibile";
  }

  const total = Math.round(
    ((longitude % 360 + 360) % 360) * 60
  ) % 21600;

  const sign =
    Math.floor(total / 1800);

  const degrees =
    Math.floor((total % 1800) / 60);

  const minutes =
    total % 60;

  return (
    signs[sign] + " " +
    degrees + "° " +
    String(minutes).padStart(2, "0") +
    "′"
  );
}

// =========================================
// GESTIONE DEI CONTROLLI
// =========================================

function updateControls() {

  get("birthDate").disabled =
    calculating;

  get("birthTime").disabled =
    calculating;

  get("birthCity").disabled =
    calculating;

  get("searchCity").disabled =
    calculating || searching;

  get("cityResults").disabled =
    calculating ||
    searching ||
    !cities.length;

  get("calculate").disabled =
    calculating ||
    searching ||
    get("cityResults").value === "";
}

function resetCities() {

  cities = [];

  get("cityResults").replaceChildren(
    new Option(
      "Cerca prima la città",
      ""
    )
  );

  get("results").replaceChildren();

  get("message").textContent = "";

  updateControls();
}

get("birthCity").addEventListener(
  "input",
  resetCities
);

for (const id of [
  "birthDate",
  "birthTime"
]) {

  get(id).addEventListener(
    "change",
    () => {
      get("results").replaceChildren();
      get("message").textContent = "";
    }
  );
}

// =========================================
// RICERCA GEOGRAFICA
// =========================================

get("searchCity").addEventListener(
  "click",
  async () => {

    const name =
      get("birthCity").value.trim();

    if (name.length < 2) {
      get("message").textContent =
        "Inserisci il nome della città.";

      return;
    }

    resetCities();

    searching = true;

    updateControls();

    get("message").textContent =
      "Ricerca della città...";

    try {

      const url =
        "https://geocoding-api.open-meteo.com/v1/search?name=" +
        encodeURIComponent(name) +
        "&count=20&language=it&format=json";

      const response =
        await fetch(url);

      if (!response.ok) {
        throw new Error(
          "Servizio geografico non disponibile."
        );
      }

      const data =
        await response.json();

      if (
        get("birthCity").value.trim() !== name
      ) {
        return;
      }

      cities = (data.results || []).filter(
        city =>
          city.timezone &&
          Number.isFinite(city.latitude) &&
          Number.isFinite(city.longitude)
      );

      if (!cities.length) {

        get("message").textContent =
          "Nessuna città trovata. Prova un altro nome.";

        return;
      }

      const select =
        get("cityResults");

      select.replaceChildren(
        new Option(
          "Seleziona la città corretta",
          ""
        )
      );

      cities.forEach(
        (city, index) => {

          const description = [
            city.name,
            city.admin2,
            city.admin1,
            city.country
          ].filter(Boolean).join(" – ");

          select.add(
            new Option(
              description,
              String(index)
            )
          );
        }
      );

      get("message").textContent =
        "Seleziona la località corretta dall'elenco.";

    } catch (error) {

      get("message").textContent =
        error.message;

    } finally {

      searching = false;

      updateControls();
    }
  }
);

get("cityResults").addEventListener(
  "change",
  () => {

    get("results").replaceChildren();

    get("message").textContent = "";

    updateControls();
  }
);

// =========================================
// CREAZIONE DELLE TABELLE
// =========================================

function addTable(
  parent,
  title,
  headers,
  rows
) {

  const heading =
    document.createElement("h3");

  heading.textContent = title;

  parent.appendChild(heading);

  const table =
    document.createElement("table");

  const header =
    table.insertRow();

  headers.forEach(value => {

    const th =
      document.createElement("th");

    th.textContent = value;

    header.appendChild(th);
  });

  rows.forEach(row => {

    const tr =
      table.insertRow();

    row.forEach(value => {

      tr.insertCell().textContent =
        value;
    });
  });

  parent.appendChild(table);
}

// =========================================
// VERIFICA DOMIFICAZIONE PLACIDUS
// =========================================

function hasValidHouses(chart) {

  return (
    chart.houses?.system === "placidus" &&

    chart.houses?.cusps?.length === 12 &&

    chart.houses.cusps.every(
      Number.isFinite
    ) &&

    Number.isFinite(chart.angles?.asc) &&
    Number.isFinite(chart.angles?.mc) &&
    Number.isFinite(chart.angles?.dsc) &&
    Number.isFinite(chart.angles?.ic) &&

    !(chart.flags || []).length
  );
}

// =========================================
// CALCOLO DEL TEMA NATALE
// =========================================

get("calculate").addEventListener(
  "click",
  async () => {

    if (calculating) return;

    const date =
      get("birthDate").value;

    const time =
      get("birthTime").value;

    const selected =
      get("cityResults").value;

    if (
      !date ||
      !time ||
      selected === ""
    ) {

      get("message").textContent =
        "Completa tutti i dati di nascita.";

      return;
    }

    const city =
      cities[Number(selected)];

    if (!city) return;

    calculating = true;

    updateControls();

    get("results").replaceChildren();

    get("message").textContent =
      "Calcolo in corso...";

    try {

      await prepareLocalTime(
        date,
        city.timezone
      );

      const birth = resolveBirth({
        date,
        time,

        timeZone:
          city.timezone,

        latitude:
          city.latitude,

        longitude:
          city.longitude,

        houseSystem:
          "placidus"
      });

      if (
        birth.flags &&
        birth.flags.length
      ) {

        throw new Error(
          "L'orario richiede una verifica: " +
          JSON.stringify(birth.flags)
        );
      }

      const chart =
        natalChart(birth);

      const result =
        get("results");

      const heading =
        document.createElement("h2");

      heading.textContent =
        "Tema natale";

      result.appendChild(heading);

      const info =
        document.createElement("p");

      info.textContent =
        city.name +
        " – " +
        (city.country || "") +
        " | " +
        date.split("-").reverse().join("/") +
        " | " +
        time +
        " | Fuso: " +
        city.timezone;

      result.appendChild(info);

      // Grafico del tema natale

      renderNatalChart(
        chart,
        result
      );

      // Posizioni dei pianeti

      const planets =
        chart.bodies.filter(
          planet =>
            Object.hasOwn(
              planetNames,
              planet.body
            )
        );

      addTable(
        result,

        "Posizioni planetarie",

        [
          "Pianeta",
          "Posizione",
          "Moto"
        ],

        planets.map(planet => [
          planetNames[planet.body],

          zodiacPosition(
            planet.lon
          ),

          planet.retrograde
            ? "Retrogrado"
            : "Diretto"
        ])
      );

      // Angoli e case

      if (hasValidHouses(chart)) {

        addTable(
          result,

          "Angoli del tema natale",

          [
            "Angolo",
            "Posizione"
          ],

          [
            [
              "Ascendente",
              zodiacPosition(
                chart.angles.asc
              )
            ],
            [
              "Discendente",
              zodiacPosition(
                chart.angles.dsc
              )
            ],
            [
              "Medio Cielo",
              zodiacPosition(
                chart.angles.mc
              )
            ],
            [
              "Fondo Cielo",
              zodiacPosition(
                chart.angles.ic
              )
            ]
          ]
        );

        addTable(
          result,

          "Case astrologiche – Placidus",

          [
            "Casa",
            "Cuspide"
          ],

          chart.houses.cusps.map(
            (cusp, index) => [
              String(index + 1),
              zodiacPosition(cusp)
            ]
          )
        );

      } else {

        const warning =
          document.createElement("p");

        warning.textContent =
          "Domificazione Placidus non verificata. Le case non vengono mostrate.";

        result.appendChild(warning);
      }

      // =====================================
      // NUOVA SEZIONE DELLE STELLE FISSE
      // =====================================

      const fixedStarsChart =
        hasValidHouses(chart)
          ? chart
          : {
              ...chart,
              angles: {}
            };

      const fixedStarsResult =
        renderFixedStars(
          fixedStarsChart,
          birth.utc,
          result
        );

      mountICPN(chart, date, result);
      mountICPNLaboratory(chart, result);

      // Messaggio conclusivo

      if (fixedStarsResult) {

        get("message").textContent =
          "Calcolo completato. Effemeridi: " +
          (
            chart.ephemeris?.name ||
            "da verificare"
          );

      } else {

        get("message").textContent =
          "Tema natale calcolato. Il modulo delle stelle fisse richiede una verifica.";
      }

    } catch (error) {

      get("message").textContent =
        "Errore: " +
        error.message;

      console.error(error);

    } finally {

      calculating = false;

      updateControls();
    }
  }
);

updateControls()
