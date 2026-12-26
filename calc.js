'use strict';

// Official Swiss Tenancy Law constants (OR Art. 269a / VMWG Art. 12a, 13, 16; BWO 2025-2026)
const BWO_CURRENT_RATE = 1.25;
const MIN_RATE = 0.25;
const MAX_RATE = 8.0;
const RATE_STEP = 0.25;
const CPI_PASS_THROUGH = 0.4; // VMWG Art. 16: max 40% of LIK/CPI change

const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 1,
  netRent: 1800,
  oldRate: 1.75,
  newRate: BWO_CURRENT_RATE,
  cpiDeltaPct: 0.8,
  costAnnualPct: 0.5,
  years: 2
});

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function snapRate(rate) {
  const n = Number(rate);
  if (!Number.isFinite(n)) return BWO_CURRENT_RATE;
  const snapped = Math.round(n / RATE_STEP) * RATE_STEP;
  return Number(clamp(snapped, MIN_RATE, MAX_RATE).toFixed(2));
}

// VMWG Art. 13 Abs. 1 step rates per 0.25% movement:
// <= 5.00%: 3.0% | (5.00%, 6.00%]: 2.5% | > 6.00%: 2.0%
function stepRatePct(upperRate) {
  if (upperRate <= 5.0 + 1e-9) return 3.0;
  if (upperRate <= 6.0 + 1e-9) return 2.5;
  return 2.0;
}

function computeInterestEffect(oldRate, newRate) {
  const from = snapRate(oldRate);
  const to = snapRate(newRate);
  const steps = Math.round(Math.abs(to - from) / RATE_STEP);
  if (steps === 0) {
    return { from, to, steps: 0, direction: 'none', interestPct: 0, upwardEquivPct: 0 };
  }
  const low = Math.min(from, to);
  const high = Math.max(from, to);
  let upwardEquivPct = 0;
  for (let i = 0; i < steps; i++) {
    const upper = Number((low + (i + 1) * RATE_STEP).toFixed(2));
    upwardEquivPct += stepRatePct(upper);
  }
  if (to > from) {
    return {
      from,
      to,
      steps,
      direction: 'increase',
      interestPct: upwardEquivPct,
      upwardEquivPct
    };
  }
  // Reverse calculation for reductions (VMWG Art. 13): -U / (100 + U) * 100
  // e.g. 1 step (-0.25% below 5%): -3/103 = -2.9126%; 2 steps: -6/106 = -5.6604%
  const reductionPct = -(upwardEquivPct / (100 + upwardEquivPct)) * 100;
  return {
    from,
    to,
    steps,
    direction: 'reduction',
    interestPct: reductionPct,
    upwardEquivPct
  };
}

function normalizeConfig(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const rentRaw = Number(input.netRent);
  const netRent = Number.isFinite(rentRaw)
    ? Math.round(clamp(rentRaw, 100, 50000) * 20) / 20
    : DEFAULT_CONFIG.netRent;
  const oldRate = Number.isFinite(Number(input.oldRate)) ? snapRate(input.oldRate) : DEFAULT_CONFIG.oldRate;
  const newRate = Number.isFinite(Number(input.newRate)) ? snapRate(input.newRate) : DEFAULT_CONFIG.newRate;
  const cpiRaw = Number(input.cpiDeltaPct);
  const cpiDeltaPct = Number.isFinite(cpiRaw)
    ? Number(clamp(cpiRaw, -10, 30).toFixed(1))
    : DEFAULT_CONFIG.cpiDeltaPct;
  const costRaw = Number(input.costAnnualPct);
  const costAnnualPct = Number.isFinite(costRaw)
    ? Number(clamp(costRaw, 0, 2).toFixed(2))
    : DEFAULT_CONFIG.costAnnualPct;
  const yearsRaw = Number(input.years);
  const years = Number.isFinite(yearsRaw)
    ? Number((Math.round(clamp(yearsRaw, 0, 20) * 2) / 2).toFixed(1))
    : DEFAULT_CONFIG.years;

  return {
    schemaVersion: 1,
    netRent,
    oldRate,
    newRate,
    cpiDeltaPct,
    costAnnualPct,
    years
  };
}

// Swiss courts & Mieterverband combine Referenzzinssatz + 40% CPI + general costs strictly additively.
function calculateRentAdjustment(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const interest = computeInterestEffect(config.oldRate, config.newRate);
  const interestPct = interest.interestPct;
  const cpiSharePct = config.cpiDeltaPct * CPI_PASS_THROUGH;
  const costPct = config.costAnnualPct * config.years;
  const totalPct = interestPct + cpiSharePct + costPct;

  const interestChf = config.netRent * (interestPct / 100);
  const cpiChf = config.netRent * (cpiSharePct / 100);
  const costChf = config.netRent * (costPct / 100);
  const deltaMonthly = interestChf + cpiChf + costChf;
  const newNetRent = Math.max(0, config.netRent + deltaMonthly);
  const deltaAnnual = deltaMonthly * 12;

  let status = 'neutral';
  if (totalPct <= -0.05) status = 'reduction';
  else if (totalPct >= 0.05) status = 'increase';

  return {
    config,
    interestSteps: interest.steps,
    interestDirection: interest.direction,
    interestPct,
    cpiSharePct,
    costPct,
    totalPct,
    interestChf,
    cpiChf,
    costChf,
    deltaMonthly,
    deltaAnnual,
    newNetRent,
    status
  };
}

// Rate ladder rows around current contract/target rate for instant comparison
function buildRateLadder(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const baseRates = [1.0, 1.25, 1.5, 1.75, 2.0, 2.25];
  if (!baseRates.includes(config.newRate)) {
    baseRates.push(config.newRate);
    baseRates.sort((a, b) => a - b);
  }
  return baseRates.map(rate => {
    const res = calculateRentAdjustment({ ...config, newRate: rate });
    return {
      rate,
      isCurrentBwo: Math.abs(rate - BWO_CURRENT_RATE) < 0.001,
      isSelected: Math.abs(rate - config.newRate) < 0.001,
      isContract: Math.abs(rate - config.oldRate) < 0.001,
      totalPct: res.totalPct,
      deltaMonthly: res.deltaMonthly,
      newNetRent: res.newNetRent,
      status: res.status
    };
  });
}

if (typeof module !== 'undefined') {
  module.exports = {
    BWO_CURRENT_RATE,
    MIN_RATE,
    MAX_RATE,
    RATE_STEP,
    CPI_PASS_THROUGH,
    DEFAULT_CONFIG,
    snapRate,
    stepRatePct,
    computeInterestEffect,
    normalizeConfig,
    calculateRentAdjustment,
    buildRateLadder
  };
}
