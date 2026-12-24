
import * as engine from "@zodiacs/engine";

const app = document.getElementById("app");

function initialize() {
    const exports = Object.keys(engine).sort();

    const heading = document.createElement("h2");
    heading.textContent = "Motore astronomico caricato";

    const status = document.createElement("p");
    status.textContent =
        "Prima verifica del Protocollo di Risonanza Biografica.";

    const details = document.createElement("pre");
    details.textContent = exports.join("\n");

    app.replaceChildren(heading, status, details);

    console.log("Motore astronomico:", engine);
}

initialize();
