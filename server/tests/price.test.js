// Run: npm test  (no database needed)
const test = require('node:test');
const assert = require('node:assert');
const countRange = require('../utils/pageRange');
const { couponDiscount, r2 } = require('../services/priceService');

test('page ranges', () => {
  assert.strictEqual(countRange('1-5, 8', 20), 6);
  assert.strictEqual(countRange('', 20), 20);
  assert.throws(() => countRange('5-1', 20));
  assert.throws(() => countRange('1-30', 20));
});
test('coupon discount', () => {
  const c = { isActive: true, type: 'percent', value: 10, minOrder: 100, maxDiscount: 20, usageLimit: 0, usedCount: 0 };
  assert.strictEqual(couponDiscount(c, 150), 15);
  assert.strictEqual(couponDiscount(c, 1000), 20);
  assert.throws(() => couponDiscount(c, 50));
});
test('rounding', () => assert.strictEqual(r2(1.005 + 1.115), 2.12));
