'use strict';

// Annual review is a maintenance checkpoint, not a statutory sunset.
const LAW_META = Object.freeze({
  region: 'VN',
  taxYear: 2026,
  effectiveFrom: '2026-01-01',
  reviewDue: '2026-12-31',
  authority: "Quốc hội · 109/2025/QH15 & 110/2025/UBTVQH15",
  officialUrl: 'https://xaydungchinhsach.chinhphu.vn/nghi-quyet-110-2025-ubtvqh15-dieu-chinh-muc-giam-tru-gia-canh-cua-thue-thu-nhap-ca-nhan-119251110101313787.htm'
});

// Anchor the native step grid at the entered value, including off-grid amounts.
function sliderBounds(value) {
  const step = 1;
  const min = Number((value % step).toFixed(8));
  const max = Math.min(500, Math.max(150, Math.ceil(value / 150) * 150));
  return { min, max };
}

function needsLawReview(now = new Date()) {
  // Both jurisdictions use UTC+7, including at the year boundary.
  return new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10) > LAW_META.reviewDue;
}

// Vietnam 13th-Month Salary & Tet Bonus PIT Engine (2026 & 2025 statutory models).
// All monetary values are in VND internally.
// Key rule: Compulsory SHUI (BHXH 8% + BHYT 1.5% + BHTN 1% = 10.5%) applies to regular
// contractual salary (with statutory caps) and does NOT apply to 13th-month / Tet bonuses.

const TAX_RULES = {
  pit2026: {
    id: 'pit2026',
    personalDed: 15_500_000, // Res. 110/2025/UBTVQH15 (from 2026 tax year)
    dependentDed: 6_200_000,
    bhxhBhytCap: 50_600_000, // 20 x 2,530,000 VND (Decree 161/2026/ND-CP)
    bhtnCap: 106_200_000,    // 20 x 5,310,000 VND Region I (Decree 293/2025/ND-CP)
    brackets: [
      [10_000_000, 0.05],
      [30_000_000, 0.10],
      [60_000_000, 0.20],
      [100_000_000, 0.30],
      [Infinity, 0.35]
    ]
  },
  pit2025: {
    id: 'pit2025',
    personalDed: 11_000_000, // Res. 954/2020/UBTVQH14
    dependentDed: 4_400_000,
    bhxhBhytCap: 46_800_000, // 20 x 2,340,000 VND
    bhtnCap: 99_200_000,     // 20 x 4,960,000 VND Region I
    brackets: [
      [5_000_000, 0.05],
      [10_000_000, 0.10],
      [18_000_000, 0.15],
      [32_000_000, 0.20],
      [52_000_000, 0.25],
      [80_000_000, 0.30],
      [Infinity, 0.35]
    ]
  }
};

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const monthlySalary = Math.round(clampNumber(input.monthlySalary, 1_000_000, 500_000_000, 25_000_000));
  const tetBonus = Math.round(clampNumber(input.tetBonus, 0, 1_500_000_000, 25_000_000));
  const dependents = Math.round(clampNumber(input.dependents, 0, 10, 0));
  const rawSplit = Math.round(clampNumber(input.splitMonths, 2, 4, 2));
  const splitMonths = [2, 3, 4].includes(rawSplit) ? rawSplit : 2;
  const taxRule = input.taxRule === 'pit2025' ? 'pit2025' : 'pit2026';
  return { monthlySalary, tetBonus, dependents, splitMonths, taxRule };
}

function getRule(taxRule) {
  return TAX_RULES[taxRule === 'pit2025' ? 'pit2025' : 'pit2026'];
}

function computeMonthlyShui(monthlySalary, taxRule) {
  const s = Math.max(0, Number(monthlySalary) || 0);
  const rule = getRule(taxRule);
  const bhxhBhytBase = Math.min(s, rule.bhxhBhytCap);
  const bhtnBase = Math.min(s, rule.bhtnCap);
  const bhxh = Math.round(bhxhBhytBase * 0.08);
  const bhyt = Math.round(bhxhBhytBase * 0.015);
  const bhtn = Math.round(bhtnBase * 0.01);
  return {
    bhxh,
    bhyt,
    bhtn,
    total: bhxh + bhyt + bhtn
  };
}

function progressivePit(taxableMonthly, taxRule) {
  const t = Math.max(0, Number(taxableMonthly) || 0);
  if (t <= 0) return { tax: 0, topRate: 0 };
  const { brackets } = getRule(taxRule);
  let prev = 0;
  let tax = 0;
  let topRate = 0;
  for (const [limit, rate] of brackets) {
    if (t <= prev) break;
    const slice = Math.min(t, limit) - prev;
    tax += slice * rate;
    topRate = rate;
    prev = limit;
  }
  return { tax, topRate };
}

function analyzeBonusTax(input = {}) {
  const cfg = normalizeConfig(input);
  const rule = getRule(cfg.taxRule);
  const shui = computeMonthlyShui(cfg.monthlySalary, cfg.taxRule);
  const familyDed = rule.personalDed + cfg.dependents * rule.dependentDed;

  // Regular month baseline (without bonus)
  const regularTaxable = Math.max(0, cfg.monthlySalary - shui.total - familyDed);
  const regularPitRes = progressivePit(regularTaxable, cfg.taxRule);
  const regularPit = Math.round(regularPitRes.tax);
  const regularNet = Math.max(0, cfg.monthlySalary - shui.total - regularPit);

  // 1. Lump sum: 100% bonus paid in 1 regular payroll month (no extra SHUI on bonus)
  const lumpTaxable = Math.max(0, cfg.monthlySalary + cfg.tetBonus - shui.total - familyDed);
  const lumpPitRes = progressivePit(lumpTaxable, cfg.taxRule);
  const lumpMonthPit = Math.round(lumpPitRes.tax);
  const lumpBonusPit = Math.max(0, lumpMonthPit - regularPit);
  const lumpBonusNet = Math.max(0, cfg.tetBonus - lumpBonusPit);
  const lumpMonthTotalNet = Math.max(0, cfg.monthlySalary + cfg.tetBonus - shui.total - lumpMonthPit);

  // 2. Split evenly across K months (e.g., Dec + Jan or 2-4 pay cycles)
  const k = cfg.splitMonths;
  const perMonthBonus = cfg.tetBonus / k;
  const splitTaxable = Math.max(0, cfg.monthlySalary + perMonthBonus - shui.total - familyDed);
  const splitMonthPitRes = progressivePit(splitTaxable, cfg.taxRule);
  const splitBonusPit = Math.max(0, Math.round(k * (splitMonthPitRes.tax - regularPitRes.tax)));
  const splitBonusNet = Math.max(0, cfg.tetBonus - splitBonusPit);
  const splitSaved = Math.max(0, lumpBonusPit - splitBonusPit);

  // 3. Annual tax finalization (Quyet toan thue): 12 steady months + bonus
  const annualNetIncomeAfterShuiAndDed = 12 * (cfg.monthlySalary - shui.total - familyDed) + cfg.tetBonus;
  const annualAvgTaxable = Math.max(0, annualNetIncomeAfterShuiAndDed / 12);
  const annualPitRes = progressivePit(annualAvgTaxable, cfg.taxRule);
  const totalAnnualPit = Math.round(12 * annualPitRes.tax);
  const regularAnnualPit = Math.round(12 * regularPitRes.tax);
  const annualBonusPit = Math.max(0, totalAnnualPit - regularAnnualPit);
  const annualBonusNet = Math.max(0, cfg.tetBonus - annualBonusPit);
  const overWithheldRefund = Math.max(0, lumpBonusPit - annualBonusPit);

  const effectiveLumpRate = cfg.tetBonus > 0 ? lumpBonusPit / cfg.tetBonus : 0;
  const effectiveAnnualRate = cfg.tetBonus > 0 ? annualBonusPit / cfg.tetBonus : 0;

  let status = 'low';
  if (cfg.tetBonus === 0 || lumpBonusPit === 0) status = 'zero';
  else if (lumpPitRes.topRate > regularPitRes.topRate || overWithheldRefund >= 500_000) status = 'spike';

  return {
    config: cfg,
    rule,
    shui,
    familyDed,
    regular: {
      taxable: regularTaxable,
      pit: regularPit,
      net: regularNet,
      topRate: regularPitRes.topRate
    },
    lump: {
      taxable: lumpTaxable,
      monthPit: lumpMonthPit,
      bonusPit: lumpBonusPit,
      bonusNet: lumpBonusNet,
      monthTotalNet: lumpMonthTotalNet,
      topRate: lumpPitRes.topRate,
      effectiveRate: effectiveLumpRate
    },
    split: {
      months: k,
      perMonthBonus,
      bonusPit: splitBonusPit,
      bonusNet: splitBonusNet,
      savedVsLump: splitSaved,
      topRate: splitMonthPitRes.topRate
    },
    annual: {
      bonusPit: annualBonusPit,
      bonusNet: annualBonusNet,
      overWithheldRefund,
      topRate: annualPitRes.topRate,
      effectiveRate: effectiveAnnualRate
    },
    status
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META, needsLawReview, sliderBounds,
    TAX_RULES,
    normalizeConfig,
    computeMonthlyShui,
    progressivePit,
    analyzeBonusTax
  };
}
