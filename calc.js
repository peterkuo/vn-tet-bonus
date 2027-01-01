'use strict';

// Single-engine Vietnam 13th-Month Salary & Tet Bonus PIT adapter backed by calculator-kit.
// Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    Object.assign(root, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('vn-tet-bonus: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  // Annual review is a maintenance checkpoint, not a statutory sunset.
  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    timeZone: DESC.LAW_META.timeZone
  });

  function projectTaxRule(id, paramsRef) {
    const p = DESC.params[paramsRef];
    return Object.freeze({
      id,
      personalDed: Number(p.personalDed),
      dependentDed: Number(p.dependentDed),
      bhxhBhytCap: Number(p.bhxhBhytCap),
      bhtnCap: Number(p.bhtnCap),
      brackets: Object.freeze(
        p.brackets.map(b => Object.freeze([b.upTo === null ? Infinity : Number(b.upTo), Number(b.rateNum) / 10000]))
      )
    });
  }

  const TAX_RULES = Object.freeze({
    pit2026: projectTaxRule('pit2026', 'vn2026'),
    pit2025: projectTaxRule('pit2025', 'vn2025')
  });

  const RULE_EVAL_DATE = Object.freeze({
    pit2026: '2026-06-01',
    pit2025: '2025-06-01'
  });

  // Exact gross monthly salaries where (salary - SHUI - personalDed) === 0 VND (0 dependents).
  const ZERO_TAXABLE_BASE_SALARY = Object.freeze({
    pit2026: '17318436',
    pit2025: '12290503'
  });

  // Anchor the native step grid at the entered value, including off-grid amounts.
  function sliderBounds(value) {
    const step = 1;
    const min = Number((value % step).toFixed(8));
    const max = Math.min(500, Math.max(150, Math.ceil(value / 150) * 150));
    return { min, max };
  }

  function needsLawReview(now = new Date()) {
    return CK.checkLawReviewDue(LAW_META, now).due;
  }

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

  function toNum(v) {
    if (typeof v === 'bigint') return CK.toSafeIntegerOrThrow(v);
    return Number(v);
  }

  function evalKit(cfg) {
    const res = engine.evaluate(
      {
        monthlySalary: String(cfg.monthlySalary),
        tetBonus: String(cfg.tetBonus),
        dependents: String(cfg.dependents),
        splitMonths: String(cfg.splitMonths)
      },
      { evaluationDate: RULE_EVAL_DATE[cfg.taxRule] }
    );
    if (!res || !res.actionsAllowed) {
      throw new Error('vn-tet-bonus engine evaluation failed: ' + (res?.reason || 'unknown'));
    }
    return res.snapshot.outputs;
  }

  function computeMonthlyShui(monthlySalary, taxRule) {
    const key = taxRule === 'pit2025' ? 'pit2025' : 'pit2026';
    const s = Math.max(0, Math.round(Number(monthlySalary) || 0));
    if (s === 0) return { bhxh: 0, bhyt: 0, bhtn: 0, total: 0 };
    // Reuse engine directly when within descriptor salary bounds; clamp to ceiling above 500M.
    const clampedSalary = Math.min(500_000_000, Math.max(1_000_000, s));
    if (s >= 1_000_000) {
      const out = evalKit({ monthlySalary: clampedSalary, tetBonus: 0, dependents: 0, splitMonths: 2, taxRule: key });
      return { bhxh: toNum(out.bhxh), bhyt: toNum(out.bhyt), bhtn: toNum(out.bhtn), total: toNum(out.shuiTotal) };
    }
    const bhxh = toNum(CK.divRoundBigInt(BigInt(s) * 80n, 1000n, 'HALF_UP'));
    const bhyt = toNum(CK.divRoundBigInt(BigInt(s) * 15n, 1000n, 'HALF_UP'));
    const bhtn = toNum(CK.divRoundBigInt(BigInt(s) * 10n, 1000n, 'HALF_UP'));
    return { bhxh, bhyt, bhtn, total: bhxh + bhyt + bhtn };
  }

  function progressivePit(taxableMonthly, taxRule) {
    const key = taxRule === 'pit2025' ? 'pit2025' : 'pit2026';
    const t = Math.max(0, Math.round(Number(taxableMonthly) || 0));
    if (t <= 0) return { tax: 0, topRate: 0 };
    const bonus = Math.min(1_500_000_000, t);
    const res = engine.evaluate(
      {
        monthlySalary: ZERO_TAXABLE_BASE_SALARY[key],
        tetBonus: String(bonus),
        dependents: '0',
        splitMonths: '2'
      },
      { evaluationDate: RULE_EVAL_DATE[key] }
    );
    if (!res || !res.actionsAllowed) {
      throw new Error('vn-tet-bonus progressivePit failed: ' + (res?.reason || 'unknown'));
    }
    const o = res.snapshot.outputs;
    return { tax: toNum(o.lumpMonthPit), topRate: toNum(o.lumpTopRateBps) / 10000 };
  }

  function analyzeBonusTax(input = {}) {
    const cfg = normalizeConfig(input);
    const rule = getRule(cfg.taxRule);
    const o = evalKit(cfg);
    const lumpBonusPit = toNum(o.lumpBonusPit);
    const annualBonusPit = toNum(o.annualBonusPit);
    const effectiveLumpRate = cfg.tetBonus > 0 ? lumpBonusPit / cfg.tetBonus : 0;
    const effectiveAnnualRate = cfg.tetBonus > 0 ? annualBonusPit / cfg.tetBonus : 0;
    const status = o.isZeroTax ? 'zero' : (o.isSpike ? 'spike' : 'low');

    return {
      config: cfg,
      rule,
      bonusBhxh: toNum(o.bonusBhxh),
      shui: {
        bhxh: toNum(o.bhxh),
        bhyt: toNum(o.bhyt),
        bhtn: toNum(o.bhtn),
        total: toNum(o.shuiTotal)
      },
      familyDed: toNum(o.familyDed),
      regular: {
        taxable: toNum(o.regularTaxable),
        pit: toNum(o.regularPit),
        net: toNum(o.regularNet),
        topRate: toNum(o.regularTopRateBps) / 10000
      },
      lump: {
        taxable: toNum(o.lumpTaxable),
        monthPit: toNum(o.lumpMonthPit),
        bonusPit: lumpBonusPit,
        bonusNet: toNum(o.lumpBonusNet),
        monthTotalNet: toNum(o.lumpMonthTotalNet),
        topRate: toNum(o.lumpTopRateBps) / 10000,
        effectiveRate: effectiveLumpRate
      },
      split: {
        months: toNum(o.splitMonthsOut),
        perMonthBonus: cfg.tetBonus / cfg.splitMonths,
        bonusPit: toNum(o.splitBonusPit),
        bonusNet: toNum(o.splitBonusNet),
        savedVsLump: toNum(o.splitSavedVsLump),
        topRate: toNum(o.splitTopRateBps) / 10000
      },
      annual: {
        bonusPit: annualBonusPit,
        bonusNet: toNum(o.annualBonusNet),
        overWithheldRefund: toNum(o.annualOverWithheldRefund),
        topRate: toNum(o.annualTopRateBps) / 10000,
        effectiveRate: effectiveAnnualRate
      },
      status
    };
  }

  return {
    LAW_META,
    needsLawReview,
    sliderBounds,
    TAX_RULES,
    normalizeConfig,
    computeMonthlyShui,
    progressivePit,
    analyzeBonusTax
  };
});
