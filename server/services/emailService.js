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
  // Option 1: Brevo over HTTPS (works on Render free)
  if (process.env.BREVO_API_KEY) {
    try {
      const r = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ sender: { name: process.env.BREVO_SENDER_NAME || 'PrintHub', email: process.env.BREVO_SENDER_EMAIL }, to: [{ email: to }], subject, htmlContent: html }),
      });
      if (!r.ok) console.error('Brevo email failed:', r.status, await r.text());
    } catch (e) { console.error('Brevo email failed:', e.message); }
    return;
  }
  // Option 2: SMTP, or print to the console when nothing is set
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