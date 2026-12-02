const Review = require('../models/Review');
const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
exports.create = asyncHandler(async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id, status: 'Delivered' });
  if (!o) throw new ApiError(400, 'You can review an order after it is delivered');
  const r = await Review.create({ user: req.user._id, order: o._id, rating: Number(req.body.rating), comment: req.body.comment });
  res.status(201).json({ review: r });
});
exports.publicList = asyncHandler(async (req, res) => res.json({ reviews: await Review.find({ isVisible: true }).sort('-createdAt').limit(12).populate('user', 'name') }));
