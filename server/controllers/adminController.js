const User = require('../models/User');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Payment = require('../models/Payment');
const AdminActivityLog = require('../models/AdminActivityLog');
const SupportTicket = require('../models/SupportTicket');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const logActivity = require('../utils/logActivity');
const { PERMISSIONS } = require('../models/User');

const paidMatch = { paymentStatus: { $in: ['paid', 'partially_refunded'] }, status: { $ne: 'Cancelled' } };
const startOfDay = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

exports.dashboard = asyncHandler(async (req, res) => {
  const [rev, totalOrders, pending, completed, customers, today] = await Promise.all([
    Order.aggregate([{ $match: paidMatch }, { $group: { _id: null, total: { $sum: '$breakdown.total' } } }]),
    Order.countDocuments(), Order.countDocuments({ status: { $nin: ['Delivered', 'Cancelled', 'Ready for Pickup'] } }),
    Order.countDocuments({ status: { $in: ['Delivered', 'Ready for Pickup'] } }), User.countDocuments({ role: 'customer' }),
    Order.countDocuments({ createdAt: { $gte: startOfDay() } }),
  ]);
  res.json({ kpis: { revenue: rev[0]?.total || 0, totalOrders, pending, completed, customers, today } });
});

exports.reports = asyncHandler(async (req, res) => {
  const days = Math.min(365, Math.max(7, Number(req.query.days) || 30));
  const since = new Date(Date.now() - days * 86400000);
  const [daily, monthly, byStatus, popular, methods, growth] = await Promise.all([
    Order.aggregate([{ $match: { ...paidMatch, createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$breakdown.total' }, orders: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Order.aggregate([{ $match: paidMatch }, { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, revenue: { $sum: '$breakdown.total' } } }, { $sort: { _id: 1 } }, { $limit: 12 }]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    OrderItem.aggregate([{ $group: { _id: '$serviceName', count: { $sum: 1 }, copies: { $sum: '$copies' } } }, { $sort: { count: -1 } }, { $limit: 6 }]),
    Payment.aggregate([{ $match: { status: { $in: ['paid', 'partially_refunded', 'pending_offline'] } } }, { $group: { _id: '$method', count: { $sum: 1 }, amount: { $sum: '$amount' } } }]),
    User.aggregate([{ $match: { role: 'customer', createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
  ]);
  res.json({ daily, monthly, byStatus, popular, methods, growth });
});

exports.customers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = 15;
  const q = { role: 'customer' };
  if (req.query.search) { const s = new RegExp(String(req.query.search).slice(0, 50).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); q.$or = [{ name: s }, { email: s }, { phone: s }]; }
  if (req.query.active) q.isActive = req.query.active === 'true';
  const [customers, total] = await Promise.all([User.find(q).sort(req.query.sort === 'oldest' ? 'createdAt' : '-createdAt').skip((page - 1) * limit).limit(limit), User.countDocuments(q)]);
  const counts = await Order.aggregate([{ $match: { user: { $in: customers.map((c) => c._id) } } }, { $group: { _id: '$user', orders: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.orders]));
  res.json({ customers: customers.map((c) => ({ ...c.toSafe(), orders: map[String(c._id)] || 0 })), total, pages: Math.ceil(total / limit) });
});
exports.toggleCustomer = asyncHandler(async (req, res) => {
  const u = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!u) throw new ApiError(404, 'Customer not found');
  u.isActive = !u.isActive; await u.save(); logActivity(req, u.isActive ? 'customer.activate' : 'customer.deactivate', u.email);
  res.json({ user: u.toSafe() });
});

// ----- admin accounts (MANAGE_ADMINS / superadmin)
const cleanPerms = (p) => (Array.isArray(p) ? p.filter((x) => PERMISSIONS.includes(x)) : []);
exports.listAdmins = asyncHandler(async (req, res) => res.json({ admins: await User.find({ role: { $in: ['admin', 'superadmin'] } }).sort('createdAt'), allPermissions: PERMISSIONS }));
exports.createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, permissions } = req.body;
  if (await User.findOne({ email: String(email).toLowerCase() })) throw new ApiError(409, 'This email is already registered');
  const u = await User.create({ name, email, password, role: 'admin', permissions: cleanPerms(permissions) });
  logActivity(req, 'admin.create', u.email, { permissions: u.permissions }); res.status(201).json({ admin: u.toSafe() });
});
exports.updateAdmin = asyncHandler(async (req, res) => {
  const u = await User.findOne({ _id: req.params.id, role: 'admin' });
  if (!u) throw new ApiError(404, 'Admin not found (the Super Admin cannot be edited here)');
  if (req.body.name) u.name = req.body.name;
  if (req.body.permissions) u.permissions = cleanPerms(req.body.permissions);
  if (typeof req.body.isActive === 'boolean') { u.isActive = req.body.isActive; if (!u.isActive) u.refreshTokenHash = undefined; }
  if (req.body.password) u.password = req.body.password;
  await u.save(); logActivity(req, 'admin.update', u.email, { permissions: u.permissions, isActive: u.isActive });
  res.json({ admin: u.toSafe() });
});
exports.activity = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = 25;
  const q = req.query.admin ? { admin: req.query.admin } : {};
  const [logs, total] = await Promise.all([AdminActivityLog.find(q).sort('-createdAt').skip((page - 1) * limit).limit(limit).populate('admin', 'name email'), AdminActivityLog.countDocuments(q)]);
  res.json({ logs, total, pages: Math.ceil(total / limit) });
});

// ----- support
exports.createTicket = asyncHandler(async (req, res) => {
  const { name, email, subject, message, order } = req.body;
  const t = await SupportTicket.create({ user: req.user?._id, name: req.user?.name || name, email: req.user?.email || email, subject, order: order || undefined, messages: [{ from: 'customer', text: message }] });
  res.status(201).json({ ticket: t });
});
exports.myTickets = asyncHandler(async (req, res) => res.json({ tickets: await SupportTicket.find({ user: req.user._id }).sort('-updatedAt') }));
exports.replyTicketCustomer = asyncHandler(async (req, res) => {
  const t = await SupportTicket.findOne({ _id: req.params.id, user: req.user._id });
  if (!t) throw new ApiError(404, 'Ticket not found');
  t.messages.push({ from: 'customer', text: req.body.message }); if (t.status === 'resolved') t.status = 'open'; await t.save(); res.json({ ticket: t });
});
exports.adminTickets = asyncHandler(async (req, res) => {
  const q = req.query.status ? { status: req.query.status } : {};
  res.json({ tickets: await SupportTicket.find(q).sort('-updatedAt').limit(100) });
});
exports.adminReplyTicket = asyncHandler(async (req, res) => {
  const t = await SupportTicket.findById(req.params.id);
  if (!t) throw new ApiError(404, 'Ticket not found');
  if (req.body.message) t.messages.push({ from: 'staff', text: req.body.message });
  if (req.body.status) t.status = req.body.status;
  await t.save(); logActivity(req, 'ticket.reply', t.subject); res.json({ ticket: t });
});
