
import {
  calculateFixedStarConjunctions,
  formatStarOrb,
  testFixedStarEngine
} from "./fixed-stars.js";

import {
  SOURCES,
  INTERPRETATION_NOTICE
} from "./fixed-stars-interpretations.js";

const SIGNS = [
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

const STYLES = `
.fixed-stars-section {
  margin: 35px auto;
  padding: 22px;
  border: 1px solid #dddddd;
  border-radius: 12px;
  background: #ffffff;
  color: #222222;
  font-family: Arial, sans-serif;
  box-sizing: border-box;
}

.fixed-stars-section h2 {
  color: #173c70;
  margin-top: 0;
  margin-bottom: 15px;
}

.fixed-stars-summary {
  font-size: 14px;
  color: #555555;
  line-height: 1.6;
  margin-bottom: 20px;
}

.fixed-star-card {
  padding: 20px 0;
  border-bottom: 1px solid #dddddd;
}

.fixed-star-card:last-child {
  border-bottom: none;
}

.fixed-star-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}

.fixed-star-name {
  font-size: 19px;
  font-weight: bold;
  color: #173c70;
}

.fixed-star-percentage {
  font-size: 18px;
  font-weight: bold;
  color: #80621b;
}

.fixed-star-bar-track {
  height: 13px;
  width: 100%;
  border-radius: 5px;
  background: #eeeeee;
  overflow: hidden;
}

.fixed-star-bar-fill {
  height: 100%;
  background: #c9a03b;
  border-radius: 5px;
}

.fixed-star-position {
  font-size: 14px;
  line-height: 1.7;
  color: #555555;
  margin: 10px 0;
}

.fixed-star-subtitle {
  font-weight: bold;
  color: #173c70;
  font-size: 15px;
  margin: 16px 0 7px;
}

.fixed-star-nature {
  line-height: 1.6;
  font-size: 15px;
  margin: 5px 0;
}

.fixed-star-meaning {
  line-height: 1.7;
  font-size: 15px;
  margin: 7px 0;
}

.fixed-star-favorable {
  color: #276344;
}

.fixed-star-unfavorable {
  color: #a13d3d;
}

.fixed-star-source {
  color: #666666;
  font-size: 13px;
  line-height: 1.6;
}

.fixed-star-details {
  margin-top: 15px;
  font-size: 14px;
  line-height: 1.6;
}

.fixed-star-details summary {
  cursor: pointer;
  color: #173c70;
  font-weight: bold;
}

.fixed-star-notice {
  font-size: 13px;
  color: #666666;
  line-height: 1.6;
  border-top: 1px solid #dddddd;
  padding-top: 15px;
  margin-top: 20px;
}

.fixed-star-warning {
  color: #945900;
  font-size: 14px;
  line-height: 1.6;
}

.fixed-star-empty {
  padding: 15px 0;
  color: #555555;
  line-height: 1.6;
}

@media (max-width: 600px) {
  .fixed-stars-section {
    padding: 15px;
  }

  .fixed-star-name {
    font-size: 16px;
  }

  .fixed-star-percentage {
    font-size: 16px;
  }

  .fixed-star-meaning,
  .fixed-star-nature {
    font-size: 14px;
  }
}
`;

function installStyles() {
  if (
    document.getElementById(
      "fixed-stars-view-styles"
    )
  ) {
    return;
  }

  const style = document.createElement("style");

  style.id = "fixed-stars-view-styles";
  style.textContent = STYLES;

  document.head.appendChild(style);
}

function element(tag, className, text) {
  const node = document.createElement(tag);

  if (className) {
    node.className = className;
  }

  if (text !== undefined) {
    node.textContent = String(text);
  }

  return node;
}

function appendText(
  parent,
  tag,
  className,
  text
) {
  const node = element(
    tag,
    className,
    text
  );

  parent.appendChild(node);

  return node;
}

function zodiacPosition(longitude) {
  if (!Number.isFinite(longitude)) {
    return "Non disponibile";
  }

  const normalized =
    ((longitude % 360) + 360) % 360;

  const totalMinutes =
    Math.round(normalized * 60) % 21600;

  const sign =
    Math.floor(totalMinutes / 1800);

  const degrees =
    Math.floor(
      (totalMinutes % 1800) / 60
    );

  const minutes =
    totalMinutes % 60;

  return (
    SIGNS[sign] + " " +
    degrees + "° " +
    String(minutes).padStart(2, "0") + "′"
  );
}

function sourceName(sourceId) {
  return SOURCES[sourceId]?.author ||
    sourceId ||
    "Fonte non specificata";
}

function sourceReference(sourceId) {
  const source = SOURCES[sourceId];

  if (!source) {
    return sourceId;
  }

  return [
    source.author,
    source.work,
    source.period,
    source.reference
  ].filter(Boolean).join(" – ");
}

// =========================================
// BARRA DI INTENSITA
// =========================================

function renderIntensity(parent, intensity) {
  const value = Math.max(
    0,
    Math.min(100, intensity)
  );

  const track = element(
    "div",
    "fixed-star-bar-track"
  );

  track.setAttribute("role", "progressbar");

  track.setAttribute(
    "aria-label",
    "Intensità geometrica"
  );

  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", "100");

  track.setAttribute(
    "aria-valuenow",
    String(Math.round(value))
  );

  const fill = element(
    "div",
    "fixed-star-bar-fill"
  );

  fill.style.width = value + "%";

  track.appendChild(fill);
  parent.appendChild(track);
}

// =========================================
// NATURA PLANETARIA
// =========================================

function renderPlanetaryNature(parent, data) {
  if (!data.length) {
    appendText(
      parent,
      "p",
      "fixed-star-source",
      "Natura planetaria non ancora documentata nel database."
    );

    return;
  }

  appendText(
    parent,
    "div",
    "fixed-star-subtitle",
    "Natura planetaria"
  );

  for (const entry of data) {
    appendText(
      parent,
      "div",
      "fixed-star-nature",
      sourceName(entry.source) +
      ": " +
      (entry.planets || []).join(" – ")
    );

    if (entry.note) {
      appendText(
        parent,
        "div",
        "fixed-star-source",
        entry.note
      );
    }
  }
}

// =========================================
// SIGNIFICATI GENERALI
// =========================================

function renderGeneralMeanings(
  parent,
  interpretations
) {
  appendText(
    parent,
    "div",
    "fixed-star-subtitle",
    "Significato generale"
  );

  if (!interpretations.length) {
    appendText(
      parent,
      "p",
      "fixed-star-source",
      "Interpretazione generale non ancora documentata nel database."
    );

    return;
  }

  for (const interpretation of interpretations) {
    appendText(
      parent,
      "div",
      "fixed-star-source",
      sourceName(interpretation.source)
    );

    if (interpretation.favorable?.length) {
      appendText(
        parent,
        "p",
        "fixed-star-meaning fixed-star-favorable",
        "Significati favorevoli: " +
        interpretation.favorable.join("; ") +
        "."
      );
    }

    if (interpretation.unfavorable?.length) {
      appendText(
        parent,
        "p",
        "fixed-star-meaning fixed-star-unfavorable",
        "Significati sfavorevoli: " +
        interpretation.unfavorable.join("; ") +
        "."
      );
    }

    if (interpretation.context) {
      appendText(
        parent,
        "p",
        "fixed-star-source",
        interpretation.context
      );
    }
  }
}

// =========================================
// INTERPRETAZIONI SPECIFICHE
// =========================================

function renderSpecificMeanings(
  parent,
  conjunction
) {
  appendText(
    parent,
    "div",
    "fixed-star-subtitle",
    "Congiunzione con " +
    conjunction.natalPoint.name
  );

  const interpretations =
    conjunction.specificInterpretations || [];

  if (!interpretations.length) {
    appendText(
      parent,
      "p",
      "fixed-star-source",
      "Interpretazione specifica non ancora documentata nel database."
    );

    return;
  }

  for (const interpretation of interpretations) {
    appendText(
      parent,
      "div",
      "fixed-star-source",
      sourceName(interpretation.source)
    );

    const description =
      interpretation.description ||
      interpretation.meaning ||
      interpretation.text;

    if (typeof description === "string") {
      appendText(
        parent,
        "p",
        "fixed-star-meaning",
        description
      );
    }

    if (
      Array.isArray(interpretation.favorable) &&
      interpretation.favorable.length
    ) {
      appendText(
        parent,
        "p",
        "fixed-star-meaning fixed-star-favorable",
        "Significati favorevoli: " +
        interpretation.favorable.join("; ")
      );
    }

    if (
      Array.isArray(interpretation.unfavorable) &&
      interpretation.unfavorable.length
    ) {
      appendText(
        parent,
        "p",
        "fixed-star-meaning fixed-star-unfavorable",
        "Significati sfavorevoli: " +
        interpretation.unfavorable.join("; ")
      );
    }

    if (interpretation.reference) {
      appendText(
        parent,
        "p",
        "fixed-star-source",
        interpretation.reference
      );
    }
  }
}

// =========================================
// FONTI E DIVERGENZE
// =========================================

function renderDetails(parent, conjunction) {
  const details = element(
    "details",
    "fixed-star-details"
  );

  appendText(
    details,
    "summary",
    "",
    "Fonti bibliografiche e approfondimenti"
  );

  if (conjunction.star.aliases?.length) {
    appendText(
      details,
      "p",
      "",
      "Nomi alternativi: " +
      conjunction.star.aliases.join(", ")
    );
  }

  if (conjunction.star.constellation) {
    appendText(
      details,
      "p",
      "",
      "Costellazione: " +
      conjunction.star.constellation
    );
  }

  if (
    Number.isFinite(
      conjunction.star.magnitude
    )
  ) {
    appendText(
      details,
      "p",
      "",
      "Magnitudine apparente: " +
      conjunction.star.magnitude.toFixed(2)
    );
  }

  if (conjunction.star.identifiers?.hip) {
    appendText(
      details,
      "p",
      "",
      "Identificativo HIP: " +
      conjunction.star.identifiers.hip
    );
  }

  if (conjunction.divergences?.length) {
    appendText(
      details,
      "div",
      "fixed-star-subtitle",
      "Divergenze tra autori"
    );

    for (const divergence of conjunction.divergences) {
      appendText(
        details,
        "p",
        "",
        sourceName(divergence.firstSource) +
        ": " +
        (divergence.firstValue || []).join(" – ") +
        "; " +
        sourceName(divergence.secondSource) +
        ": " +
        (divergence.secondValue || []).join(" – ")
      );
    }
  }

  for (const note of conjunction.notes || []) {
    appendText(
      details,
      "p",
      "",
      note
    );
  }

  appendText(
    details,
    "div",
    "fixed-star-subtitle",
    "Bibliografia"
  );

  if (conjunction.sources?.length) {
    for (const source of conjunction.sources) {
      appendText(
        details,
        "p",
        "fixed-star-source",
        sourceReference(source)
      );
    }
  } else {
    appendText(
      details,
      "p",
      "fixed-star-source",
      "Fonti interpretative non ancora registrate."
    );
  }

  parent.appendChild(details);
}

// =========================================
// SCHEDA DELLA SINGOLA CONGIUNZIONE
// =========================================

function renderStarCard(parent, conjunction) {
  const card = element(
    "article",
    "fixed-star-card"
  );

  const header = element(
    "div",
    "fixed-star-header"
  );

  appendText(
    header,
    "div",
    "fixed-star-name",
    conjunction.star.name +
    " – " +
    conjunction.natalPoint.name
  );

  appendText(
    header,
    "div",
    "fixed-star-percentage",
    Math.round(conjunction.intensity) + "%"
  );

  card.appendChild(header);

  renderIntensity(
    card,
    conjunction.intensity
  );

  const position = element(
    "div",
    "fixed-star-position"
  );

  appendText(
    position,
    "div",
    "",
    "Congiunzione – Orbe: " +
    formatStarOrb(conjunction.orb)
  );

  appendText(
    position,
    "div",
    "",
    "Posizione della stella: " +
    zodiacPosition(
      conjunction.star.longitude
    )
  );

  appendText(
    position,
    "div",
    "",
    "Posizione del punto natale: " +
    zodiacPosition(
      conjunction.natalPoint.longitude
    )
  );

  card.appendChild(position);

  renderPlanetaryNature(
    card,
    conjunction.planetaryNature || []
  );

  renderGeneralMeanings(
    card,
    conjunction.generalInterpretations || []
  );

  renderSpecificMeanings(
    card,
    conjunction
  );

  renderDetails(
    card,
    conjunction
  );

  parent.appendChild(card);
}

// =========================================
// SEZIONE PRINCIPALE
// =========================================

export function renderFixedStars(
  chart,
  utc,
  container
) {
  installStyles();

  const previous = container.querySelector(
    ".fixed-stars-section"
  );

  if (previous) {
    previous.remove();
  }

  const section = element(
    "section",
    "fixed-stars-section"
  );

  appendText(
    section,
    "h2",
    "",
    "Stelle fisse nel tema natale"
  );

  container.appendChild(section);

  try {
    const tests = testFixedStarEngine();

    if (tests.failed > 0) {
      throw new Error(
        "Controlli interni del motore non superati."
      );
    }

    const result =
      calculateFixedStarConjunctions(
        chart,
        utc
      );

    appendText(
      section,
      "p",
      "fixed-stars-summary",
      "Stelle analizzate: " +
      result.analyzedStars +
      " · Punti natali: " +
      result.analyzedNatalPoints +
      " · Congiunzioni rilevate: " +
      result.totalConjunctions +
      " · Orbe massimo: 1°"
    );

    if (!result.conjunctions.length) {
      appendText(
        section,
        "p",
        "fixed-star-empty",
        "Non sono state rilevate congiunzioni con le stelle fisse presenti nel catalogo entro la tolleranza stabilita."
      );
    }

    for (const conjunction of result.conjunctions) {
      renderStarCard(
        section,
        conjunction
      );
    }

    if (result.skippedStars.length) {
      appendText(
        section,
        "p",
        "fixed-star-warning",
        "Attenzione: " +
        result.skippedStars.length +
        " stelle non sono state analizzate per incompletezza o errore dei dati astronomici."
      );
    }

    appendText(
      section,
      "p",
      "fixed-star-notice",
      INTERPRETATION_NOTICE +
      " Le barre rappresentano esclusivamente l'intensità geometrica delle congiunzioni. Le stelle fisse non modificano gli indici ciclici e biografici."
    );

    appendText(
      section,
      "p",
      "fixed-star-source",
      "Catalogo astronomico: HYG Database 4.1 – David Nash / Astronexus – CC BY-SA 4.0."
    );

    const attribution = element(
      "a",
      "fixed-star-source",
      "Licenza del catalogo astronomico"
    );

    attribution.href =
      "https://creativecommons.org/licenses/by-sa/4.0/";

    attribution.target = "_blank";
    attribution.rel = "noopener noreferrer";

    section.appendChild(attribution);

    return result;

  } catch (error) {
    appendText(
      section,
      "p",
      "fixed-star-warning",
      "Impossibile completare il calcolo delle stelle fisse: " +
      error.message
    );

    console.error(error);

    return null;
  }
}
