const PDFDocument = require('pdfkit');
module.exports = function streamInvoice(res, order, items, user, settings) {
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="invoice-${order.orderId}.pdf"`);
  doc.pipe(res);
  doc.fontSize(20).text(settings.siteName, { continued: false });
  doc.fontSize(9).fillColor('#555').text(settings.address).text(`${settings.contactEmail} | ${settings.contactPhone}`);
  doc.moveDown().fillColor('#000').fontSize(14).text(`Invoice: ${order.orderId}`);
  doc.fontSize(10).text(`Date: ${order.createdAt.toLocaleDateString('en-IN')}`).text(`Customer: ${user.name} (${user.email})`);
  if (order.address?.line1) doc.text(`Ship to: ${order.address.name}, ${order.address.line1}, ${order.address.city}, ${order.address.state} ${order.address.pincode}`);
  doc.moveDown();
  items.forEach((it, i) => {
    doc.text(`${i + 1}. ${it.serviceName} | ${it.fileName || 'No file'} | ${it.pages} pages x ${it.copies} copies | ₹${it.lineTotal.toFixed(2)}`);
  });
  const b = order.breakdown;
  doc.moveDown();
  const row = (k, v) => doc.text(`${k}: ₹${(v || 0).toFixed(2)}`, { align: 'right' });
  row('Printing', b.printing); row('Binding', b.binding); row('Lamination', b.lamination); row('Packaging', b.packaging);
  row('Delivery', b.delivery); row('Discount', -b.discount); row('Tax', b.tax);
  doc.fontSize(12).text(`Total: ₹${b.total.toFixed(2)}`, { align: 'right' });
  doc.fontSize(9).fillColor('#555').text(`Payment: ${order.paymentMethod} (${order.paymentStatus})`, { align: 'right' });
  doc.end();
};
