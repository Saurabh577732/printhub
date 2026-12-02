const nodemailer = require('nodemailer');
let transporter;
function get() {
  if (transporter !== undefined) return transporter;
  transporter = process.env.SMTP_HOST ? nodemailer.createTransport({
    host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587),
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  }) : null;
  return transporter;
}
async function sendMail({ to, subject, html }) {
  const t = get();
  if (!t) { console.log(`\n[email:console] To: ${to}\nSubject: ${subject}\n${html.replace(/<[^>]+>/g, ' ')}\n`); return; }
  try { await t.sendMail({ from: process.env.MAIL_FROM, to, subject, html }); }
  catch (e) { console.error('Email failed:', e.message); }
}
const wrap = (title, body) => `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto"><h2 style="color:#0e7490">${title}</h2>${body}<p style="color:#888;font-size:12px">PrintHub</p></div>`;
const templates = {
  welcome: (u) => ({ subject: 'Welcome to PrintHub', html: wrap('Welcome!', `<p>Hi ${u.name}, your account is ready. Upload a document and place your first order.</p>`) }),
  reset: (u, link) => ({ subject: 'Reset your PrintHub password', html: wrap('Password reset', `<p>Hi ${u.name}, click the link below within 30 minutes to set a new password.</p><p><a href="${link}">${link}</a></p><p>If you did not ask for this, ignore this email.</p>`) }),
  orderPlaced: (u, o) => ({ subject: `Order ${o.orderId} received`, html: wrap('Order received', `<p>Hi ${u.name}, we received your order <b>${o.orderId}</b>. Total: ₹${o.breakdown.total}.</p>`) }),
  status: (u, o) => ({ subject: `Order ${o.orderId}: ${o.status}`, html: wrap('Order update', `<p>Hi ${u.name}, your order <b>${o.orderId}</b> is now <b>${o.status}</b>.</p>`) }),
};
module.exports = { sendMail, templates };
