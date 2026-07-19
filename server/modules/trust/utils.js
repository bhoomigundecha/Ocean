'use strict';

/**
 * @module utils
 * @description Pure utility functions used across the Trust Engine.
 *              No imports from other trust modules — no side effects.
 */

/**
 * Clamps a numeric value within [min, max].
 *
 * @param  {number} value
 * @param  {number} min
 * @param  {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/**
 * Calculates the great-circle distance between two geographic coordinates
 * using the Haversine formula.
 *
 * @param  {{ lat: number, lon: number }} a - First coordinate
 * @param  {{ lat: number, lon: number }} b - Second coordinate
 * @returns {number} Distance in kilometres
 */
function haversineDistance(a, b) {
  const R = 6371; // Earth's radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);

  const haversine =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLon * sinDLon;

  return R * 2 * Math.asin(Math.sqrt(haversine));
}

/**
 * Determines whether a given hour (0–23) falls within business hours.
 *
 * @param  {number} hour  - Hour in 24-hour format (0–23)
 * @param  {number} start - First valid business hour (inclusive)
 * @param  {number} end   - Last valid business hour (inclusive)
 * @returns {boolean}
 */
function isBusinessHour(hour, start, end) {
  if (!Number.isFinite(hour)) return false;
  return hour >= start && hour <= end;
}

/**
 * Returns the elapsed time in minutes between two ISO timestamp strings.
 * Returns Infinity if either timestamp is missing or unparseable.
 *
 * @param  {string} olderIso  - Earlier timestamp
 * @param  {string} newerIso  - Later timestamp
 * @returns {number} Minutes elapsed
 */
function minutesBetween(olderIso, newerIso) {
  const a = new Date(olderIso).getTime();
  const b = new Date(newerIso).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Infinity;
  return Math.abs(b - a) / 60_000;
}

/**
 * Safely normalizes a string to lowercase-trimmed form.
 * Returns an empty string for non-string input.
 *
 * @param  {*} value
 * @returns {string}
 */
function normalizeString(value) {
  return typeof value === 'string' ? value.toLowerCase().trim() : '';
}

/**
 * Rounds a number to two decimal places.
 *
 * @param  {number} value
 * @returns {number}
 */
function round2(value) {
  return Math.round(value * 100) / 100;
}

module.exports = {
  clamp,
  haversineDistance,
  isBusinessHour,
  minutesBetween,
  normalizeString,
  round2,
};
