const Cart = require('../models/Cart');
const Service = require('../models/Service');
const UploadedFile = require('../models/UploadedFile');
const Coupon = require('../models/Coupon');
const WebsiteSettings = require('../models/WebsiteSettings');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const countRange = require('../utils/pageRange');
const { calculate } = require('../services/priceService');

const populated = (q) => q.populate('items.service', 'name category requiresFile').populate('items.file', 'originalName size pageCount mimeType');
async function getCart(userId) {
  const c = await Cart.findOneAndUpdate({ user: userId }, { $setOnInsert: { user: userId, items: [] } }, { upsert: true, new: true });
  return populated(Cart.findById(c._id));
}

async function buildItem(userId, body) {
  const svc = await Service.findById(body.service);
  if (!svc || !svc.isActive) throw new ApiError(400, 'This service is not available');
  const o = body.options || {};
  const check = (val, list, label) => { if (list.length && !list.includes(val)) throw new ApiError(400, `Choose a valid ${label}`); };
  check(o.paperSize, svc.paperSizes, 'paper size'); check(o.paperType, svc.paperTypes, 'paper type');
  check(o.binding || 'none', ['none', ...svc.bindings.filter((b) => b !== 'none')], 'binding');
  check(o.lamination || 'none', ['none', ...svc.laminations.filter((b) => b !== 'none')], 'lamination');
  if (o.colorMode === 'color' && !svc.allowColor) throw new ApiError(400, 'Colour is not available for this service');
  if (o.sided === 'double' && !svc.allowDouble) throw new ApiError(400, 'Double-sided is not available for this service');

  let file = null; let total = Number(body.pages) || 0;
  if (svc.requiresFile) {
    file = await UploadedFile.findOne({ _id: body.file, owner: userId, status: { $in: ['temp', 'attached'] } });
    if (!file) throw new ApiError(400, 'Upload a file for this item');
    total = file.pageCount || total;
    if (!total) throw new ApiError(400, 'We could not count the pages. Enter the page count for this file');
  }
  if (!total) throw new ApiError(400, 'Enter the number of pages');
  let pages;
  try { pages = countRange(o.pageRange, total); } catch (e) { throw new ApiError(400, e.message); }
  const copies = Number(body.copies);
  if (!Number.isInteger(copies) || copies < 1 || copies > 1000) throw new ApiError(400, 'Copies must be between 1 and 1000');
  return { service: svc._id, file: file?._id, options: { paperSize: o.paperSize, paperType: o.paperType, colorMode: o.colorMode === 'color' ? 'color' : 'bw', sided: o.sided === 'double' ? 'double' : 'single', binding: o.binding || 'none', lamination: o.lamination || 'none', pageRange: o.pageRange, notes: o.notes }, pages, copies };
}

exports.get = asyncHandler(async (req, res) => res.json({ cart: await getCart(req.user._id) }));
exports.add = asyncHandler(async (req, res) => {
  const item = await buildItem(req.user._id, req.body);
  const cart = await Cart.findOne({ user: req.user._id }) || new Cart({ user: req.user._id, items: [] });
  if (cart.items.length >= 50) throw new ApiError(400, 'Cart is full (50 items)');
  cart.items.push(item); await cart.save();
  res.status(201).json({ cart: await populated(Cart.findById(cart._id)) });
});
exports.update = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  const it = cart?.items.id(req.params.itemId);
  if (!it) throw new ApiError(404, 'Item not found');
  const merged = await buildItem(req.user._id, { service: it.service, file: it.file, pages: it.pages, copies: it.copies, ...req.body, options: { ...it.options.toObject(), ...(req.body.options || {}) } });
  it.set(merged); await cart.save();
  res.json({ cart: await populated(Cart.findById(cart._id)) });
});
exports.remove = asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $pull: { items: { _id: req.params.itemId } } });
  res.json({ cart: await getCart(req.user._id) });
});
exports.clear = asyncHandler(async (req, res) => { await Cart.updateOne({ user: req.user._id }, { items: [] }); res.json({ message: 'Cart cleared' }); });

exports.quote = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.service');
  const coupon = req.query.coupon ? await Coupon.findOne({ code: String(req.query.coupon).toUpperCase() }) : null;
  if (req.query.coupon && !coupon) throw new ApiError(400, 'Coupon code not found');
  const settings = await WebsiteSettings.get();
  res.json(await calculate({ items: cart?.items || [], settings, fulfillment: req.query.fulfillment === 'delivery' ? 'delivery' : 'pickup', coupon }));
});
