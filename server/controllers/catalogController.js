const Service = require('../models/Service');
const Pricing = require('../models/Pricing');
const WebsiteSettings = require('../models/WebsiteSettings');
const Coupon = require('../models/Coupon');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { calculate } = require('../services/priceService');
const logActivity = require('../utils/logActivity');

const publicSettings = (s) => ({
  siteName: s.siteName, tagline: s.tagline, contactEmail: s.contactEmail, contactPhone: s.contactPhone, address: s.address,
  currency: s.currency, maxFileSizeMB: s.maxFileSizeMB, allowedExtensions: s.allowedExtensions,
  codEnabled: s.codEnabled, payAtStoreEnabled: s.payAtStoreEnabled, cancelWindowStatuses: s.cancelWindowStatuses,
  pricing: { packagingCharge: s.pricing.packagingCharge, deliveryCharge: s.pricing.deliveryCharge, freeDeliveryAbove: s.pricing.freeDeliveryAbove, taxPercent: s.pricing.taxPercent, doubleSidedDiscountPercent: s.pricing.doubleSidedDiscountPercent, binding: Object.fromEntries(s.pricing.binding), lamination: Object.fromEntries(s.pricing.lamination) },
});

exports.publicConfig = asyncHandler(async (req, res) => res.json({ settings: publicSettings(await WebsiteSettings.get()) }));
exports.listServices = asyncHandler(async (req, res) => res.json({ services: await Service.find({ isActive: true }).sort('sortOrder name') }));
exports.publicPricing = asyncHandler(async (req, res) => res.json({ pricing: await Pricing.find({ isActive: true }).populate('service', 'name category') }));

// ---- admin: services
exports.adminListServices = asyncHandler(async (req, res) => res.json({ services: await Service.find().sort('sortOrder name') }));
exports.createService = asyncHandler(async (req, res) => {
  const s = await Service.create(req.body); logActivity(req, 'service.create', s.name); res.status(201).json({ service: s });
});
exports.updateService = asyncHandler(async (req, res) => {
  const s = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!s) throw new ApiError(404, 'Service not found'); logActivity(req, 'service.update', s.name); res.json({ service: s });
});
exports.deleteService = asyncHandler(async (req, res) => {
  const s = await Service.findByIdAndDelete(req.params.id);
  if (!s) throw new ApiError(404, 'Service not found');
  await Pricing.deleteMany({ service: s._id }); logActivity(req, 'service.delete', s.name); res.json({ message: 'Service deleted' });
});

// ---- admin: pricing
exports.adminListPricing = asyncHandler(async (req, res) => res.json({ pricing: await Pricing.find().populate('service', 'name category').sort('service paperSize') }));
exports.createPricing = asyncHandler(async (req, res) => { const p = await Pricing.create(req.body); logActivity(req, 'pricing.create', String(p._id)); res.status(201).json({ pricing: p }); });
exports.updatePricing = asyncHandler(async (req, res) => {
  const p = await Pricing.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!p) throw new ApiError(404, 'Price not found'); logActivity(req, 'pricing.update', String(p._id)); res.json({ pricing: p });
});
exports.deletePricing = asyncHandler(async (req, res) => { await Pricing.findByIdAndDelete(req.params.id); logActivity(req, 'pricing.delete', req.params.id); res.json({ message: 'Price removed' }); });

// ---- admin: settings (extra charges, limits, payment toggles)
exports.adminGetSettings = asyncHandler(async (req, res) => res.json({ settings: (await WebsiteSettings.get()).toObject({ flattenMaps: true }) }));
exports.updateSettings = asyncHandler(async (req, res) => {
  const s = await WebsiteSettings.get();
  const { key, _id, __v, ...rest } = req.body;
  s.set(rest); await s.save(); logActivity(req, 'settings.update', 'website', Object.keys(rest));
  res.json({ settings: s.toObject({ flattenMaps: true }) });
});

// ---- price quote (no login needed, nothing stored)
exports.quote = asyncHandler(async (req, res) => {
  const { items, fulfillment, couponCode } = req.body;
  if (!Array.isArray(items) || !items.length || items.length > 50) throw new ApiError(400, 'Add at least one item');
  const clean = items.map((i) => ({ service: i.service, options: i.options, pages: Math.max(1, Number(i.pages) || 1), copies: Math.min(1000, Math.max(1, Number(i.copies) || 1)) }));
  const coupon = couponCode ? await Coupon.findOne({ code: String(couponCode).toUpperCase() }) : null;
  if (couponCode && !coupon) throw new ApiError(400, 'Coupon code not found');
  const settings = await WebsiteSettings.get();
  res.json(await calculate({ items: clean, settings, fulfillment, coupon }));
});

// ---- admin: coupons
exports.listCoupons = asyncHandler(async (req, res) => res.json({ coupons: await Coupon.find().sort('-createdAt') }));
exports.createCoupon = asyncHandler(async (req, res) => { const c = await Coupon.create(req.body); logActivity(req, 'coupon.create', c.code); res.status(201).json({ coupon: c }); });
exports.updateCoupon = asyncHandler(async (req, res) => {
  const c = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!c) throw new ApiError(404, 'Coupon not found'); logActivity(req, 'coupon.update', c.code); res.json({ coupon: c });
});
exports.deleteCoupon = asyncHandler(async (req, res) => { await Coupon.findByIdAndDelete(req.params.id); logActivity(req, 'coupon.delete', req.params.id); res.json({ message: 'Coupon deleted' }); });
