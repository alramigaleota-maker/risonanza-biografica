// Protocollo di Risonanza Biografica — Giuseppe Galeota
import { positions } from '@zodiacs/engine';
import { useDe440 } from '@zodiacs/engine/de440/pack';
import { calculateICPNSeries, NATAL_WEIGHTS, TRANSIT_WEIGHTS } from './icpn.js';
export const TRANSITS_VERSION = '1.0.0';
export const DAILY_SAMPLE_UTC = '12:00:00';
const names = Object.keys(TRANSIT_WEIGHTS);
const cache = new Map();
const MAX_CACHE = 50000;
let initialized = false;
function dayInstant(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('Data richiesta: AAAA-MM-GG');
  const date = new Date(day + 'T' + DAILY_SAMPLE_UTC + 'Z');
  if (!Number.isFinite(+date) || date.toISOString().slice(0,10) !== day) throw new Error('Data non valida: ' + day);
  // Intervallo prudenziale documentato per il pacchetto DE440.
  if (day < '1800-01-01' || day >= '2200-01-01') throw new RangeError('Data fuori intervallo verificato 1800–2199');
  return date.toISOString();
}
export function getTransitSnapshot(day) {
  const instant = dayInstant(day);
  if (cache.has(day)) return cache.get(day);
  if (!initialized) { useDe440(); initialized = true; }
  const bodies = positions(instant);
  if (!Array.isArray(bodies)) throw new Error('Risposta astronomica non valida');
  const result = {};
  for (const name of names) {
    const p = bodies.find(b => b.body === name);
    if (!p || !Number.isFinite(p.lon) || typeof p.retrograde !== 'boolean') throw new Error('Posizione non disponibile: ' + name);
    result[name] = Object.freeze({longitude: ((p.lon % 360)+360)%360, retrograde:p.retrograde});
  }
  const snapshot = Object.freeze({date:day,utc:instant,planets:Object.freeze(result)});
  if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
  cache.set(day,snapshot);
  return snapshot;
}
export function getTransitLongitudes(day) {
  const {planets} = getTransitSnapshot(day);
  return Object.fromEntries(names.map(name => [name,planets[name].longitude]));
}
export function clearTransitCache(){cache.clear();}
export function extractNatalLongitudes(chart) {
  if (chart?.houses?.system !== 'placidus' || chart.houses.cusps?.length !== 12 || !chart.houses.cusps.every(Number.isFinite) || chart.flags?.length) throw new Error('ICPN non disponibile: domificazione Placidus non verificata.');
  const result = {ASC:chart.angles?.asc,MC:chart.angles?.mc};
  for (const name of Object.keys(NATAL_WEIGHTS)) {
    if (name !== 'ASC' && name !== 'MC') result[name] = chart.bodies?.find(p=>p.body===name)?.lon;
    if (!Number.isFinite(result[name])) throw new Error('Punto natale non disponibile: '+name);
  }
  return result;
}
export async function calculateAstronomicalICPN({chart,startDate,endDate,onProgress,signal}) {
  dayInstant(startDate);dayInstant(endDate);
  return calculateICPNSeries({natal:extractNatalLongitudes(chart),startDate,endDate,getTransits:getTransitLongitudes,onProgress,signal});
}
