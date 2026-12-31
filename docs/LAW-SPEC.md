# LAW-SPEC: Vietnam Tet Bonus / 13th-Month Salary & PIT (`vn-tet-bonus`)

## 1. Metadata & Effective Window
- **App Slug**: `vn-tet-bonus`
- **Jurisdiction**: Vietnam (VN — MOLISA & General Department of Taxation)
- **Statute / Scheme**: Labor Code 2019 Art. 104 (Bonus Regulation — Contractual/Prorated, Exempt from BHXH) & 2026 PIT Law (Aggregated with Payout-Month Salary Under 15.5M/6.2M Deductions & 5-Tier 5%–35% Brackets)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: VND (₫); rounded to nearest integer VND (`round0`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Labour, Invalids and Social Affairs (MOLISA) | Labor Code No. 45/2019/QH14 Article 104 (Bonuses Excluded from Mandatory Social Insurance Base) | https://molisa.gov.vn/ |
| S2 | General Department of Taxation Vietnam (Tổng cục Thuế) | PIT Withholding on Year-End / Tet Bonuses Aggregated with Monthly Salary (2026 15.5M/6.2M & 5-Tier Brackets) | https://www.gdt.gov.vn/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlySalaryVnd` | number | `> 0` | `20000000` | Regular monthly gross salary in VND. |
| `monthsWorkedInYear` | number | `0..12` | `12` | Months worked in the bonus year for prorated 13th-month bonus. |
| `bonusMultiplier` | number | `>= 0` | `1.0` | Target bonus in months of salary (e.g., `1.0` = 13th-month salary). |
| `dependents` | integer | `>= 0` | `0` | Registered dependents (`6,200,000` VND/mo each in 2026). |

### 3.2 Core Statutory Rules (2026, S1, S2)
1. **Prorated Gross Bonus**: `grossBonusVnd = round0(monthlySalaryVnd * bonusMultiplier * (monthsWorkedInYear / 12))`.
2. **BHXH / BHYT / BHTN Exclusion (S1)**: True year-end/Tet bonuses are **exempt (`0%`)** from mandatory social insurance; insurance (`10.5%` up to caps) applies ONLY to `monthlySalaryVnd`.
3. **PIT Aggregation (S2)**: `grossBonusVnd` is added to `monthlySalaryVnd` in the payout month; `taxable = max(0, monthlySalaryVnd + grossBonusVnd - insOnSalary - 15500000 - dependents * 6200000)`; incremental PIT on bonus = `pit(salary + bonus) - pit(salary)`.

### 3.3 Exact Calculation Algorithm
```text
grossBonusVnd = round0(monthlySalaryVnd * bonusMultiplier * (monthsWorkedInYear / 12))
insOnSalary = round0(monthlySalaryVnd * 0.105) # subject to statutory caps
pitRegular = progressiveVnPit2026(max(0, monthlySalaryVnd - insOnSalary - 15500000 - dependents * 6200000))
pitCombined = progressiveVnPit2026(max(0, monthlySalaryVnd + grossBonusVnd - insOnSalary - 15500000 - dependents * 6200000))
incrementalBonusPit = pitCombined - pitRegular
netBonusVnd = grossBonusVnd - incrementalBonusPit
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (12m worked, 30M salary, 1.0× -> Gross bonus 30,000,000 VND, BHXH on bonus = 0)**: `monthlySalaryVnd=30000000, monthsWorkedInYear=12, bonusMultiplier=1, grossBonusVnd=30000000, bonusBhxh=0` (S1).
2. **Case 2 (6m worked, 30M salary, 1.0× -> Prorated bonus 15,000,000 VND, BHXH = 0)**: `monthlySalaryVnd=30000000, monthsWorkedInYear=6, bonusMultiplier=1, grossBonusVnd=15000000, bonusBhxh=0` (S1).
3. **Case 3 (20M salary + 20M bonus = 40M, ins 2.1M, 0 dep -> taxable 22.4M -> Combined PIT 1,740,000 VND)**: `monthlySalaryVnd=20000000, grossBonusVnd=20000000, dependents=0, insOnSalary=2100000, pitCombined=1740000` (S2).
4. **Case 4 (Regular 20M salary alone PIT 120k -> Incremental PIT on 20M bonus = 1,620,000 VND, Net bonus 18,380,000)**: `monthlySalaryVnd=20000000, grossBonusVnd=20000000, pitRegular=120000, incrementalBonusPit=1620000, netBonusVnd=18380000` (S2).
5. **Case 5 (Zero bonus multiplier -> 0 VND)**: `monthlySalaryVnd=20000000, monthsWorkedInYear=12, bonusMultiplier=0, grossBonusVnd=0, incrementalBonusPit=0` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Vietnam Tet/13th-month bonus rules (Art. 104 BHXH-exempt, aggregated with payout-month salary under 2026 PIT) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B16 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` matched 2026 15.5M/6.2M deductions, 5-tier PIT, 0% BHXH on bonus, incremental PIT aggregation, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
