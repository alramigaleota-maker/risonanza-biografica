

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


useDe440();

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
