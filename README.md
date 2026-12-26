# VN 13th Month & Tet Bonus (`vn-tet-bonus`)

**Live App**: https://peterkuo.github.io/vn-tet-bonus/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for employees in Vietnam (`VN` region only). Compares Vietnam Personal Income Tax (PIT) withholding when a **13th-month salary or Tet bonus (*Thưởng Tết*)** is paid as a lump sum in a single payroll cycle versus split across 2–4 months or settled at annual finalization (*quyết toán thuế*).

> **Disclaimer**: For local estimation reference only — not official tax, legal, or financial advice. Uses Vietnam 2026 PIT rules (Law 109/2025/QH15 5-bracket progressive schedule, Resolution 110/2025/UBTVQH15 personal deduction VND 15.5M / dependent VND 6.2M, Decree 161/2026 BHXH/BHYT cap VND 50.6M, Decree 293/2025 Region I BHTN cap VND 106.2M) and includes a 2025 7-bracket baseline toggle (VND 11M / 4.4M) in Help (`?`).

## Features

- **Lump-Sum vs. Split vs. Annual Settlement**: Enter monthly gross salary, Tet / 13th-month bonus (or tap `1× / 1.5× / 2× / 3×` multipliers), and registered dependents (`0–4`) to see immediate lump-sum PIT withholding, bracket jump alerts, cash-flow saved by splitting across 2–4 months, and estimated refund at *quyết toán thuế*.
- **SHUI Exemption Modeled Accurately**: Compulsory BHXH (8%) + BHYT (1.5%) + BHTN (1%) apply only to regular contractual salary up to statutory caps; 13th-month / Tet bonuses are exempt from SHUI and subject only to PIT.
- **PIT Rule Toggle in Help (`?`)**: Switch between **2026 PIT (15.5M / 6.2M · 5 brackets)** and **2025 PIT (11.0M / 4.4M · 7 brackets)**.
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Vietnamese (`vi`) and English (`en`) UI per `(A)`-class region-specific rules (`VN`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/vn-tet-bonus/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
