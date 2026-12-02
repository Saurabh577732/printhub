const router = require('express').Router();
const { protect, optionalAuth, staff, requirePermission, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { authLimiter, uploadLimiter } = require('../middleware/rateLimit');
const auth = require('../controllers/authController');
const user = require('../controllers/userController');
const cat = require('../controllers/catalogController');
const files = require('../controllers/fileController');
const cart = require('../controllers/cartController');
const orders = require('../controllers/orderController');
const pay = require('../controllers/paymentController');
const admin = require('../controllers/adminController');
const reviews = require('../controllers/reviewController');
const { STATUSES } = require('../models/Order');

const email = { required: true, type: 'email', label: 'Email' };
const password = { required: true, type: 'password', label: 'Password' };

// ---- auth
router.post('/auth/register', authLimiter, validate({ name: { required: true, type: 'string', max: 80, label: 'Name' }, email, password }), auth.register);
router.post('/auth/login', authLimiter, validate({ email, password: { required: true } }), auth.login);
router.post('/auth/admin-login', authLimiter, validate({ email, password: { required: true } }), auth.adminLogin);
router.post('/auth/refresh', auth.refresh);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', protect, auth.me);
router.post('/auth/forgot-password', authLimiter, validate({ email }), auth.forgotPassword);
router.post('/auth/reset-password/:token', authLimiter, validate({ password }), auth.resetPassword);
router.post('/auth/change-password', protect, validate({ currentPassword: { required: true }, newPassword: { required: true, type: 'password', label: 'New password' } }), auth.changePassword);

// ---- public catalog
router.get('/config', cat.publicConfig);
router.get('/services', cat.listServices);
router.get('/pricing', cat.publicPricing);
router.post('/quote', cat.quote);
router.get('/reviews', reviews.publicList);
router.post('/support', optionalAuth, validate({ subject: { required: true, type: 'string', max: 150 }, message: { required: true, type: 'string', max: 2000 }, email: { type: 'email' } }), admin.createTicket);

// ---- customer
router.put('/me', protect, user.updateProfile);
router.get('/me/addresses', protect, user.listAddresses);
router.post('/me/addresses', protect, user.addAddress);
router.put('/me/addresses/:id', protect, user.updateAddress);
router.delete('/me/addresses/:id', protect, user.deleteAddress);
router.get('/me/notifications', protect, user.notifications);
router.post('/me/notifications/read', protect, user.markNotificationsRead);
router.get('/me/tickets', protect, admin.myTickets);
router.post('/me/tickets/:id/reply', protect, validate({ message: { required: true, type: 'string', max: 2000 } }), admin.replyTicketCustomer);

router.post('/files', protect, uploadLimiter, upload, files.upload);
router.get('/files', protect, files.mine);
router.patch('/files/:id/pages', protect, files.setPageCount);
router.delete('/files/:id', protect, files.remove);
router.get('/files/:id/download', protect, files.download);

router.get('/cart', protect, cart.get);
router.post('/cart/items', protect, cart.add);
router.put('/cart/items/:itemId', protect, cart.update);
router.delete('/cart/items/:itemId', protect, cart.remove);
router.delete('/cart', protect, cart.clear);
router.get('/cart/quote', protect, cart.quote);

router.post('/orders', protect, validate({ fulfillment: { required: true, enum: ['pickup', 'delivery'] }, paymentMethod: { required: true, enum: ['online', 'cod', 'store'] } }), orders.create);
router.get('/orders', protect, orders.mine);
router.get('/orders/:id', protect, orders.getOne);
router.post('/orders/:id/cancel', protect, orders.cancel);
router.get('/orders/:id/invoice', protect, orders.invoice);
router.post('/orders/:id/review', protect, validate({ rating: { required: true, type: 'number', min: 1, max: 5 } }), reviews.create);

router.post('/payments/order/:orderId', protect, pay.createRazorpayOrder);
router.post('/payments/verify', protect, validate({ razorpay_order_id: { required: true }, razorpay_payment_id: { required: true }, razorpay_signature: { required: true } }), pay.verify);
router.post('/payments/failed', protect, pay.reportFailure);
router.get('/payments', protect, pay.mine);

// ---- staff (every route checks a permission)
const A = '/admin';
router.get(`${A}/dashboard`, protect, staff, requirePermission('VIEW_REPORTS'), admin.dashboard);
router.get(`${A}/reports`, protect, staff, requirePermission('VIEW_REPORTS'), admin.reports);

router.get(`${A}/orders`, protect, staff, requirePermission('MANAGE_ORDERS'), orders.adminList);
router.patch(`${A}/orders/:id/status`, protect, staff, requirePermission('MANAGE_ORDERS'), validate({ status: { required: true, enum: STATUSES } }), orders.updateStatus);
router.post(`${A}/orders/:id/cancel`, protect, staff, requirePermission('MANAGE_ORDERS'), orders.adminCancel);
router.get(`${A}/tickets`, protect, staff, requirePermission('MANAGE_ORDERS'), admin.adminTickets);
router.post(`${A}/tickets/:id/reply`, protect, staff, requirePermission('MANAGE_ORDERS'), admin.adminReplyTicket);

router.get(`${A}/customers`, protect, staff, requirePermission('MANAGE_CUSTOMERS'), admin.customers);
router.patch(`${A}/customers/:id/toggle`, protect, staff, requirePermission('MANAGE_CUSTOMERS'), admin.toggleCustomer);

router.get(`${A}/services`, protect, staff, requirePermission('MANAGE_SERVICES'), cat.adminListServices);
router.post(`${A}/services`, protect, staff, requirePermission('MANAGE_SERVICES'), validate({ name: { required: true }, slug: { required: true }, category: { required: true, enum: ['document', 'book', 'photo', 'certificate', 'additional'] } }), cat.createService);
router.put(`${A}/services/:id`, protect, staff, requirePermission('MANAGE_SERVICES'), cat.updateService);
router.delete(`${A}/services/:id`, protect, staff, requirePermission('MANAGE_SERVICES'), cat.deleteService);

router.get(`${A}/pricing`, protect, staff, requirePermission('MANAGE_PRICING'), cat.adminListPricing);
router.post(`${A}/pricing`, protect, staff, requirePermission('MANAGE_PRICING'), cat.createPricing);
router.put(`${A}/pricing/:id`, protect, staff, requirePermission('MANAGE_PRICING'), cat.updatePricing);
router.delete(`${A}/pricing/:id`, protect, staff, requirePermission('MANAGE_PRICING'), cat.deletePricing);
router.get(`${A}/coupons`, protect, staff, requirePermission('MANAGE_PRICING'), cat.listCoupons);
router.post(`${A}/coupons`, protect, staff, requirePermission('MANAGE_PRICING'), cat.createCoupon);
router.put(`${A}/coupons/:id`, protect, staff, requirePermission('MANAGE_PRICING'), cat.updateCoupon);
router.delete(`${A}/coupons/:id`, protect, staff, requirePermission('MANAGE_PRICING'), cat.deleteCoupon);

router.get(`${A}/payments`, protect, staff, requirePermission('MANAGE_PAYMENTS'), pay.adminList);
router.post(`${A}/payments/:id/refund`, protect, staff, requirePermission('MANAGE_PAYMENTS'), pay.refund);

// website settings and admin accounts: Super Admin / MANAGE_ADMINS only
router.get(`${A}/settings`, protect, staff, requirePermission('MANAGE_ADMINS'), cat.adminGetSettings);
router.put(`${A}/settings`, protect, staff, requirePermission('MANAGE_ADMINS'), cat.updateSettings);
router.get(`${A}/admins`, protect, authorize('superadmin'), admin.listAdmins);
router.post(`${A}/admins`, protect, authorize('superadmin'), validate({ name: { required: true }, email, password }), admin.createAdmin);
router.put(`${A}/admins/:id`, protect, authorize('superadmin'), admin.updateAdmin);
router.get(`${A}/activity`, protect, authorize('superadmin'), admin.activity);

module.exports = router;
