'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "vn-tet-bonus",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "VN",
    "jurisdiction": "VN-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Quốc hội · 109/2025/QH15 & 110/2025/UBTVQH15",
    "officialUrl": "https://xaydungchinhsach.chinhphu.vn/nghi-quyet-110-2025-ubtvqh15-dieu-chinh-muc-giam-tru-gia-canh-cua-thue-thu-nhap-ca-nhan-119251110101313787.htm",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Ho_Chi_Minh",
    "sources": [
      "Labor Code No. 45/2019/QH14 Art. 104 (13th-month / Tet bonuses exempt from compulsory SHUI)",
      "Law 109/2025/QH15 (2026 5-tier PIT brackets: 5-35%)",
      "Resolution 110/2025/UBTVQH15 (2026 deductions: 15.5M personal / 6.2M dependent)",
      "Decree 161/2026/ND-CP (50.6M BHXH/BHYT cap from 2026-07-01)",
      "Decree 293/2025/ND-CP (106.2M Region I BHTN cap from 2026-01-01)",
      "Resolution 954/2020/UBTVQH14 (2025 7-tier baseline: 11M personal / 4.4M dependent, 46.8M / 99.2M caps)"
    ],
    "exclusions": [
      "Assumes Region I BHTN ceiling and steady monthly contractual salary across 12 months for annual finalization",
      "Cross-year cash-basis payouts spanning December and January fall into separate tax years"
    ],
    "assumptions": [
      "13th-month salary and Tet bonuses are excluded from BHXH/BHYT/BHTN (0%) and aggregated with payout-month salary for PIT"
    ]
  },
  "ruleSets": [
    {
      "id": "vn-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "vn2025"
    },
    {
      "id": "vn-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "vn2026"
    }
  ],
  "format": {
    "currency": "VND",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlySalary",
      "type": "money",
      "min": "1000000",
      "max": "500000000",
      "default": "25000000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "tetBonus",
      "type": "money",
      "min": "0",
      "max": "1500000000",
      "default": "25000000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "dependents",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "splitMonths",
      "type": "enum",
      "options": [
        "2",
        "3",
        "4"
      ],
      "default": "2",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-25m-1x",
      "kind": "synthetic",
      "values": {
        "monthlySalary": "25000000",
        "tetBonus": "25000000",
        "dependents": "0",
        "splitMonths": "2"
      }
    },
    {
      "id": "spike-25m-2x",
      "kind": "synthetic",
      "values": {
        "monthlySalary": "25000000",
        "tetBonus": "50000000",
        "dependents": "0",
        "splitMonths": "2"
      }
    }
  ],
  "params": {
    "vn2026": {
      "personalDed": "15500000",
      "dependentDed": "6200000",
      "bhxhBhytCap": "50600000",
      "bhtnCap": "106200000",
      "bhxhPermille": "80",
      "bhytPermille": "15",
      "bhtnPermille": "10",
      "refundAlertThreshold": "500000",
      "splitChoices": {
        "2": {
          "k": "2"
        },
        "3": {
          "k": "3"
        },
        "4": {
          "k": "4"
        }
      },
      "brackets": [
        {
          "upTo": "10000000",
          "rateNum": "500"
        },
        {
          "upTo": "30000000",
          "rateNum": "1000"
        },
        {
          "upTo": "60000000",
          "rateNum": "2000"
        },
        {
          "upTo": "100000000",
          "rateNum": "3000"
        },
        {
          "upTo": null,
          "rateNum": "3500"
        }
      ]
    },
    "vn2025": {
      "personalDed": "11000000",
      "dependentDed": "4400000",
      "bhxhBhytCap": "46800000",
      "bhtnCap": "99200000",
      "bhxhPermille": "80",
      "bhytPermille": "15",
      "bhtnPermille": "10",
      "refundAlertThreshold": "500000",
      "splitChoices": {
        "2": {
          "k": "2"
        },
        "3": {
          "k": "3"
        },
        "4": {
          "k": "4"
        }
      },
      "brackets": [
        {
          "upTo": "5000000",
          "rateNum": "500"
        },
        {
          "upTo": "10000000",
          "rateNum": "1000"
        },
        {
          "upTo": "18000000",
          "rateNum": "1500"
        },
        {
          "upTo": "32000000",
          "rateNum": "2000"
        },
        {
          "upTo": "52000000",
          "rateNum": "2500"
        },
        {
          "upTo": "80000000",
          "rateNum": "3000"
        },
        {
          "upTo": null,
          "rateNum": "3500"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "splitK",
      "op": "lookup.exact",
      "args": [
        "$p.splitChoices",
        "$in.splitMonths"
      ],
      "field": "k"
    },
    {
      "id": "tetBonusOut",
      "op": "math.add",
      "args": [
        "$in.tetBonus",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bhxhBhytBase",
      "op": "math.min",
      "args": [
        "$in.monthlySalary",
        "$p.bhxhBhytCap"
      ]
    },
    {
      "id": "bhtnBase",
      "op": "math.min",
      "args": [
        "$in.monthlySalary",
        "$p.bhtnCap"
      ]
    },
    {
      "id": "bhxh",
      "op": "math.mulDivRound",
      "args": [
        "$n.bhxhBhytBase",
        "$p.bhxhPermille",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bhyt",
      "op": "math.mulDivRound",
      "args": [
        "$n.bhxhBhytBase",
        "$p.bhytPermille",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bhtn",
      "op": "math.mulDivRound",
      "args": [
        "$n.bhtnBase",
        "$p.bhtnPermille",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "shuiBhxhBhyt",
      "op": "math.add",
      "args": [
        "$n.bhxh",
        "$n.bhyt"
      ]
    },
    {
      "id": "shuiTotal",
      "op": "math.add",
      "args": [
        "$n.shuiBhxhBhyt",
        "$n.bhtn"
      ]
    },
    {
      "id": "bonusBhxh",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "depDedTotal",
      "op": "math.mul",
      "args": [
        "$in.dependents",
        "$p.dependentDed"
      ]
    },
    {
      "id": "familyDed",
      "op": "math.add",
      "args": [
        "$p.personalDed",
        "$n.depDedTotal"
      ]
    },
    {
      "id": "afterShuiSalary",
      "op": "math.sub",
      "args": [
        "$in.monthlySalary",
        "$n.shuiTotal"
      ]
    },
    {
      "id": "regularSignedTaxable",
      "op": "math.sub",
      "args": [
        "$n.afterShuiSalary",
        "$n.familyDed"
      ]
    },
    {
      "id": "regularTaxable",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.regularSignedTaxable"
      ]
    },
    {
      "id": "regularTier",
      "op": "tier.progressive",
      "args": [
        "$n.regularTaxable",
        "$p.brackets"
      ],
      "rateDenominator": 1,
      "thresholdScale": {
        "int": "1"
      },
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "regularPit",
      "op": "math.divRound",
      "args": [
        "$n.regularTier",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "regularNetRaw",
      "op": "math.sub",
      "args": [
        "$n.afterShuiSalary",
        "$n.regularPit"
      ]
    },
    {
      "id": "regularNet",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.regularNetRaw"
      ]
    },
    {
      "id": "regularIsPositive",
      "op": "logic.gt",
      "args": [
        "$n.regularTaxable",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "regularTopRateBps",
      "op": "logic.if",
      "args": [
        "$n.regularIsPositive",
        "$n.regularTier.marginalRateNum",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "lumpSignedTaxable",
      "op": "math.add",
      "args": [
        "$n.regularSignedTaxable",
        "$in.tetBonus"
      ]
    },
    {
      "id": "lumpTaxable",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.lumpSignedTaxable"
      ]
    },
    {
      "id": "lumpTier",
      "op": "tier.progressive",
      "args": [
        "$n.lumpTaxable",
        "$p.brackets"
      ],
      "rateDenominator": 1,
      "thresholdScale": {
        "int": "1"
      },
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "lumpMonthPit",
      "op": "math.divRound",
      "args": [
        "$n.lumpTier",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lumpBonusPitRaw",
      "op": "math.sub",
      "args": [
        "$n.lumpMonthPit",
        "$n.regularPit"
      ]
    },
    {
      "id": "lumpBonusPit",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.lumpBonusPitRaw"
      ]
    },
    {
      "id": "lumpBonusNetRaw",
      "op": "math.sub",
      "args": [
        "$in.tetBonus",
        "$n.lumpBonusPit"
      ]
    },
    {
      "id": "lumpBonusNet",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.lumpBonusNetRaw"
      ]
    },
    {
      "id": "salaryPlusBonus",
      "op": "math.add",
      "args": [
        "$n.afterShuiSalary",
        "$in.tetBonus"
      ]
    },
    {
      "id": "lumpMonthTotalNetRaw",
      "op": "math.sub",
      "args": [
        "$n.salaryPlusBonus",
        "$n.lumpMonthPit"
      ]
    },
    {
      "id": "lumpMonthTotalNet",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.lumpMonthTotalNetRaw"
      ]
    },
    {
      "id": "lumpIsPositive",
      "op": "logic.gt",
      "args": [
        "$n.lumpTaxable",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "lumpTopRateBps",
      "op": "logic.if",
      "args": [
        "$n.lumpIsPositive",
        "$n.lumpTier.marginalRateNum",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "splitRegScaled",
      "op": "math.mul",
      "args": [
        "$n.splitK",
        "$n.regularSignedTaxable"
      ]
    },
    {
      "id": "splitTaxableScaledRaw",
      "op": "math.add",
      "args": [
        "$n.splitRegScaled",
        "$in.tetBonus"
      ]
    },
    {
      "id": "splitTaxableScaled",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.splitTaxableScaledRaw"
      ]
    },
    {
      "id": "splitRegTaxableScaled",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.splitRegScaled"
      ]
    },
    {
      "id": "splitTier",
      "op": "tier.progressive",
      "args": [
        "$n.splitTaxableScaled",
        "$p.brackets"
      ],
      "rateDenominator": 1,
      "thresholdScale": "$n.splitK",
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "splitRegTier",
      "op": "tier.progressive",
      "args": [
        "$n.splitRegTaxableScaled",
        "$p.brackets"
      ],
      "rateDenominator": 1,
      "thresholdScale": "$n.splitK",
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "splitBonusPitNumRaw",
      "op": "math.sub",
      "args": [
        "$n.splitTier",
        "$n.splitRegTier"
      ]
    },
    {
      "id": "splitBonusPitNum",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.splitBonusPitNumRaw"
      ]
    },
    {
      "id": "splitBonusPit",
      "op": "math.divRound",
      "args": [
        "$n.splitBonusPitNum",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "splitBonusNetRaw",
      "op": "math.sub",
      "args": [
        "$in.tetBonus",
        "$n.splitBonusPit"
      ]
    },
    {
      "id": "splitBonusNet",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.splitBonusNetRaw"
      ]
    },
    {
      "id": "splitSavedRaw",
      "op": "math.sub",
      "args": [
        "$n.lumpBonusPit",
        "$n.splitBonusPit"
      ]
    },
    {
      "id": "splitSavedVsLump",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.splitSavedRaw"
      ]
    },
    {
      "id": "splitIsPositive",
      "op": "logic.gt",
      "args": [
        "$n.splitTaxableScaled",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "splitTopRateBps",
      "op": "logic.if",
      "args": [
        "$n.splitIsPositive",
        "$n.splitTier.marginalRateNum",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "annualRegScaled",
      "op": "math.mul",
      "args": [
        {
          "int": "12"
        },
        "$n.regularSignedTaxable"
      ]
    },
    {
      "id": "annualTaxableScaledRaw",
      "op": "math.add",
      "args": [
        "$n.annualRegScaled",
        "$in.tetBonus"
      ]
    },
    {
      "id": "annualTaxableScaled",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.annualTaxableScaledRaw"
      ]
    },
    {
      "id": "annualTier",
      "op": "tier.progressive",
      "args": [
        "$n.annualTaxableScaled",
        "$p.brackets"
      ],
      "rateDenominator": 1,
      "thresholdScale": {
        "int": "12"
      },
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "totalAnnualPit",
      "op": "math.divRound",
      "args": [
        "$n.annualTier",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "regularAnnualNum",
      "op": "math.mul",
      "args": [
        {
          "int": "12"
        },
        "$n.regularTier"
      ]
    },
    {
      "id": "regularAnnualPit",
      "op": "math.divRound",
      "args": [
        "$n.regularAnnualNum",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualBonusPitRaw",
      "op": "math.sub",
      "args": [
        "$n.totalAnnualPit",
        "$n.regularAnnualPit"
      ]
    },
    {
      "id": "annualBonusPit",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.annualBonusPitRaw"
      ]
    },
    {
      "id": "annualBonusNetRaw",
      "op": "math.sub",
      "args": [
        "$in.tetBonus",
        "$n.annualBonusPit"
      ]
    },
    {
      "id": "annualBonusNet",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.annualBonusNetRaw"
      ]
    },
    {
      "id": "annualRefundRaw",
      "op": "math.sub",
      "args": [
        "$n.lumpBonusPit",
        "$n.annualBonusPit"
      ]
    },
    {
      "id": "annualOverWithheldRefund",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.annualRefundRaw"
      ]
    },
    {
      "id": "annualIsPositive",
      "op": "logic.gt",
      "args": [
        "$n.annualTaxableScaled",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "annualTopRateBps",
      "op": "logic.if",
      "args": [
        "$n.annualIsPositive",
        "$n.annualTier.marginalRateNum",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bonusIsZero",
      "op": "logic.eq",
      "args": [
        "$in.tetBonus",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "lumpPitIsZero",
      "op": "logic.eq",
      "args": [
        "$n.lumpBonusPit",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isZeroTax",
      "op": "logic.or",
      "args": [
        "$n.bonusIsZero",
        "$n.lumpPitIsZero"
      ]
    },
    {
      "id": "isBracketJump",
      "op": "logic.gt",
      "args": [
        "$n.lumpTopRateBps",
        "$n.regularTopRateBps"
      ]
    },
    {
      "id": "isHighRefund",
      "op": "logic.gte",
      "args": [
        "$n.annualOverWithheldRefund",
        "$p.refundAlertThreshold"
      ]
    },
    {
      "id": "isSpike",
      "op": "logic.or",
      "args": [
        "$n.isBracketJump",
        "$n.isHighRefund"
      ]
    }
  ],
  "outputs": [
    {
      "id": "tetBonusOut",
      "ref": "$n.tetBonusOut",
      "type": "money"
    },
    {
      "id": "bonusBhxh",
      "ref": "$n.bonusBhxh",
      "type": "money"
    },
    {
      "id": "bhxh",
      "ref": "$n.bhxh",
      "type": "money"
    },
    {
      "id": "bhyt",
      "ref": "$n.bhyt",
      "type": "money"
    },
    {
      "id": "bhtn",
      "ref": "$n.bhtn",
      "type": "money"
    },
    {
      "id": "shuiTotal",
      "ref": "$n.shuiTotal",
      "type": "money"
    },
    {
      "id": "familyDed",
      "ref": "$n.familyDed",
      "type": "money"
    },
    {
      "id": "regularTaxable",
      "ref": "$n.regularTaxable",
      "type": "money"
    },
    {
      "id": "regularPit",
      "ref": "$n.regularPit",
      "type": "money"
    },
    {
      "id": "regularNet",
      "ref": "$n.regularNet",
      "type": "money"
    },
    {
      "id": "regularTopRateBps",
      "ref": "$n.regularTopRateBps",
      "type": "integer"
    },
    {
      "id": "lumpTaxable",
      "ref": "$n.lumpTaxable",
      "type": "money"
    },
    {
      "id": "lumpMonthPit",
      "ref": "$n.lumpMonthPit",
      "type": "money"
    },
    {
      "id": "lumpBonusPit",
      "ref": "$n.lumpBonusPit",
      "type": "money"
    },
    {
      "id": "lumpBonusNet",
      "ref": "$n.lumpBonusNet",
      "type": "money"
    },
    {
      "id": "lumpMonthTotalNet",
      "ref": "$n.lumpMonthTotalNet",
      "type": "money"
    },
    {
      "id": "lumpTopRateBps",
      "ref": "$n.lumpTopRateBps",
      "type": "integer"
    },
    {
      "id": "splitMonthsOut",
      "ref": "$n.splitK",
      "type": "integer"
    },
    {
      "id": "splitBonusPit",
      "ref": "$n.splitBonusPit",
      "type": "money"
    },
    {
      "id": "splitBonusNet",
      "ref": "$n.splitBonusNet",
      "type": "money"
    },
    {
      "id": "splitSavedVsLump",
      "ref": "$n.splitSavedVsLump",
      "type": "money"
    },
    {
      "id": "splitTopRateBps",
      "ref": "$n.splitTopRateBps",
      "type": "integer"
    },
    {
      "id": "annualBonusPit",
      "ref": "$n.annualBonusPit",
      "type": "money"
    },
    {
      "id": "annualBonusNet",
      "ref": "$n.annualBonusNet",
      "type": "money"
    },
    {
      "id": "annualOverWithheldRefund",
      "ref": "$n.annualOverWithheldRefund",
      "type": "money"
    },
    {
      "id": "annualTopRateBps",
      "ref": "$n.annualTopRateBps",
      "type": "integer"
    },
    {
      "id": "isZeroTax",
      "ref": "$n.isZeroTax",
      "type": "boolean"
    },
    {
      "id": "isBracketJump",
      "ref": "$n.isBracketJump",
      "type": "boolean"
    },
    {
      "id": "isSpike",
      "ref": "$n.isSpike",
      "type": "boolean"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "lumpBonusNet",
          "annualOverWithheldRefund"
        ]
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "VN-TET-LAW-CASE1-30M-12M",
      "VN-TET-LAW-CASE2-PRORATED-6M",
      "VN-TET-LAW-CASE3-4-20M-AGGREGATION",
      "VN-TET-LAW-CASE5-ZERO-BONUS",
      "VN-TET-SHUI-CAP-60M-2026",
      "VN-TET-UNUSED-DEDUCTION-ANNUAL-REFUND",
      "VN-TET-SPIKE-25M-50M-2026",
      "VN-TET-2025-RULE-25M-25M-1DEP-3MOS",
      "VN-TET-MAX-500M-3X-2026"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
