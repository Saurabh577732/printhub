const Pricing = require('../models/Pricing');
const Service = require('../models/Service');
const ApiError = require('../utils/ApiError');

const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const mapGet = (m, k) => (m instanceof Map ? m.get(k) : (m || {})[k]) || 0;

function couponDiscount(coupon, base) {
  if (!coupon) return 0;
  const now = new Date();
  if (!coupon.isActive) throw new ApiError(400, 'This coupon is not active');
  if (coupon.validFrom && now < coupon.validFrom) throw new ApiError(400, 'This coupon is not valid yet');
  if (coupon.validTo && now > coupon.validTo) throw new ApiError(400, 'This coupon has expired');
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, 'This coupon has been fully used');
  if (base < coupon.minOrder) throw new ApiError(400, `Add items worth ₹${coupon.minOrder} to use this coupon`);
  let d = coupon.type === 'percent' ? (base * coupon.value) / 100 : coupon.value;
  if (coupon.maxDiscount) d = Math.min(d, coupon.maxDiscount);
  return Math.min(d, base);
}

/**
 * items: [{ service, options:{paperSize,paperType,colorMode,sided,binding,lamination}, pages, copies }]
 * Returns per-line totals and the full breakdown. Prices come ONLY from the database.
 */
async function calculate({ items, settings, fulfillment = 'pickup', coupon = null }) {
  if (!items.length) throw new ApiError(400, 'Your cart is empty');
  const p = settings.pricing;
  let printing = 0, binding = 0, lamination = 0;
  const lines = [];

  for (const it of items) {
    const svcId = it.service._id || it.service;
    const svc = it.service.name ? it.service : await Service.findById(svcId);
    if (!svc || !svc.isActive) throw new ApiError(400, 'A selected service is no longer available');
    const o = it.options || {};
    const price = await Pricing.findOne({ service: svc._id, paperSize: o.paperSize, paperType: o.paperType, colorMode: o.colorMode || 'bw', isActive: true });
    if (!price) throw new ApiError(400, `No price is set for ${svc.name} (${o.paperSize}, ${o.paperType}, ${o.colorMode === 'color' ? 'colour' : 'black & white'})`);

    let linePrint = price.pricePerSide * it.pages * it.copies;
    linePrint += mapGet(p.specialPaper, o.paperType) * it.pages * it.copies;
    if (o.sided === 'double') linePrint *= 1 - p.doubleSidedDiscountPercent / 100;
    const lineBind = mapGet(p.binding, o.binding || 'none') * it.copies;
    const lineLam = mapGet(p.lamination, o.lamination || 'none') * it.pages * it.copies;

    printing += linePrint; binding += lineBind; lamination += lineLam;
    lines.push({ serviceName: svc.name, lineTotal: r2(linePrint + lineBind + lineLam), printing: r2(linePrint), binding: r2(lineBind), lamination: r2(lineLam) });
  }

  const subtotal = printing + binding + lamination;
  const discount = couponDiscount(coupon, subtotal);
  const packaging = p.packagingCharge;
  const delivery = fulfillment === 'delivery' && subtotal - discount < p.freeDeliveryAbove ? p.deliveryCharge : 0;
  const taxable = subtotal - discount + packaging + delivery;
  const tax = (taxable * p.taxPercent) / 100;
  const breakdown = {
    printing: r2(printing), binding: r2(binding), lamination: r2(lamination), packaging: r2(packaging),
    delivery: r2(delivery), discount: r2(discount), taxable: r2(taxable), tax: r2(tax), total: r2(taxable + tax),
  };
  return { lines, breakdown, taxPercent: p.taxPercent };
}
module.exports = { calculate, couponDiscount, r2 };
