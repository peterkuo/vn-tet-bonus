import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const calc = createRequire(import.meta.url)('../calc.js');
const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('local day after the review deadline displays a non-blocking reminder', () => {
  const { LAW_META, needsLawReview } = calc;
  const end = Date.parse(LAW_META.reviewDue + 'T23:59:59.999+07:00');
  assert.equal(needsLawReview(new Date(end)), false);
  assert.equal(needsLawReview(new Date(end + 1)), true);
  assert.equal(LAW_META.region, 'VN');
  assert.match(page, /id="lawWarning" role="status" hidden/);
  assert.match(page, /<dialog[^>]*>[\s\S]*id="language"/);
});

test('range includes typed values and keeps a reversible step grid', () => {
  for (const value of [150, 151, 500, 499.999999]) {
    const { min, max } = calc.sliderBounds(value);
    assert.ok(min <= value && max >= value);
    const steps = (value - min) / 1;
    assert.ok(Math.abs(Math.round(steps) - steps) < 1e-6);
  }
  assert.match(page, /id="salaryRange"[^>]*step="1"/);
});
