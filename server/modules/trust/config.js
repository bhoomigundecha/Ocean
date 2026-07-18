'use strict';

/**
 * @module config
 * @description Loads and exposes environment-driven configuration for the
 *              Trust Engine.  All environment variables are read once at
 *              startup so the rest of the engine works with typed values.
 */

const {
  BUSINESS_HOURS_START,
  BUSINESS_HOURS_END,
  IMPOSSIBLE_TRAVEL_MAX_KMH,
  IMPOSSIBLE_TRAVEL_MIN_MINUTES,
  FAILED_ATTEMPTS_THRESHOLD,
} = require('./constants');

/**
 * Trust Engine runtime configuration.
 *
 * @typedef  {Object} TrustEngineConfig
 * @property {string}  env                       - Runtime environment (development | production | test)
 * @property {number}  businessHoursStart        - First valid business hour (0–23)
 * @property {number}  businessHoursEnd          - Last valid business hour (0–23, inclusive)
 * @property {number}  impossibleTravelMaxKmh    - Max travel speed before impossible-travel triggers
 * @property {number}  impossibleTravelMinMinutes - Min gap between logins for travel check
 * @property {number}  failedAttemptsThreshold   - Failed logins before penalty triggers
 */

/** @type {TrustEngineConfig} */
const config = {
  env: process.env.TRUST_ENGINE_ENV || process.env.NODE_ENV || 'development',

  businessHoursStart: parseInt(process.env.TRUST_BUSINESS_HOURS_START, 10)
    || BUSINESS_HOURS_START,

  businessHoursEnd: parseInt(process.env.TRUST_BUSINESS_HOURS_END, 10)
    || BUSINESS_HOURS_END,

  impossibleTravelMaxKmh: parseInt(process.env.TRUST_TRAVEL_MAX_KMH, 10)
    || IMPOSSIBLE_TRAVEL_MAX_KMH,

  impossibleTravelMinMinutes: parseInt(process.env.TRUST_TRAVEL_MIN_MINUTES, 10)
    || IMPOSSIBLE_TRAVEL_MIN_MINUTES,

  failedAttemptsThreshold: parseInt(process.env.TRUST_FAILED_ATTEMPTS_THRESHOLD, 10)
    || FAILED_ATTEMPTS_THRESHOLD,
};

module.exports = config;
