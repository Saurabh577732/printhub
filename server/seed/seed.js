require('dns').setServers(['8.8.8.8', '1.1.1.1']);
// Sample data: services, prices, coupons, a demo customer. Safe to run again.
require('../config/env');
const mongoose = require('mongoose');
const Service = require('../models/Service');
const Pricing = require('../models/Pricing');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const WebsiteSettings = require('../models/WebsiteSettings');

const services = [
  { name: 'Document Printing', slug: 'document-printing', category: 'document', description: 'PDF and Word documents, black & white or colour.', paperSizes: ['A4', 'A3', 'A5'], paperTypes: ['Standard 75gsm', 'Premium 100gsm'], bindings: ['none', 'spiral'], laminations: ['none'], sortOrder: 1, base: { A4: 1.5, A3: 4, A5: 1 }, colorMult: 6 },
  { name: 'Book Printing', slug: 'book-printing', category: 'book', description: 'Full books with spiral, soft or hard binding.', paperSizes: ['A4', 'A5'], paperTypes: ['Standard 75gsm', 'Premium 100gsm'], bindings: ['spiral', 'soft', 'hard'], laminations: ['none', 'matte', 'glossy'], sortOrder: 2, base: { A4: 1.2, A5: 0.8 }, colorMult: 6 },
  { name: 'Photo Printing', slug: 'photo-printing', category: 'photo', description: 'Passport, ID, 4x6, 5x7 and 8x10 photos.', paperSizes: ['Passport', 'ID', '4x6', '5x7', '8x10'], paperTypes: ['Glossy', 'Matte'], bindings: ['none'], laminations: ['none'], allowDouble: false, sortOrder: 3, base: { Passport: 5, ID: 8, '4x6': 12, '5x7': 25, '8x10': 45 }, colorMult: 1, colorOnly: true },
  { name: 'Certificate Printing', slug: 'certificate-printing', category: 'certificate', description: 'Certificates on standard or premium paper, laminated if you want.', paperSizes: ['A4', 'A3'], paperTypes: ['Standard certificate', 'Premium certificate'], bindings: ['none'], laminations: ['none', 'matte', 'glossy'], allowDouble: false, sortOrder: 4, base: { A4: 20, A3: 45 }, colorMult: 1, colorOnly: true },
  { name: 'Project & Assignment Printing', slug: 'project-printing', category: 'additional', description: 'Projects and assignments, ready to submit.', paperSizes: ['A4'], paperTypes: ['Standard 75gsm'], bindings: ['none', 'spiral', 'soft'], laminations: ['none', 'glossy'], sortOrder: 5, base: { A4: 2 }, colorMult: 5 },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await WebsiteSettings.get();
  for (const s of services) {
    const { base, colorMult, colorOnly, ...data } = s;
    const svc = await Service.findOneAndUpdate({ slug: s.slug }, data, { upsert: true, new: true, setDefaultsOnInsert: true });
    for (const size of data.paperSizes) for (const type of data.paperTypes) {
      const premium = /premium|glossy/i.test(type) ? 1.3 : 1;
      for (const colorMode of colorOnly ? ['color'] : ['bw', 'color']) {
        const price = Math.round(base[size] * premium * (colorMode === 'color' ? colorMult : 1) * 100) / 100;
        await Pricing.findOneAndUpdate({ service: svc._id, paperSize: size, paperType: type, colorMode }, { pricePerSide: price, isActive: true }, { upsert: true });
      }
    }
  }
  await Coupon.findOneAndUpdate({ code: 'WELCOME10' }, { type: 'percent', value: 10, minOrder: 100, maxDiscount: 200, description: '10% off your order', isActive: true }, { upsert: true });
  await Coupon.findOneAndUpdate({ code: 'FLAT50' }, { type: 'flat', value: 50, minOrder: 500, description: '₹50 off orders above ₹500', isActive: true }, { upsert: true });
  if (!(await User.findOne({ email: 'customer@printhub.local' }))) await User.create({ name: 'Demo Customer', email: 'customer@printhub.local', phone: '9876543210', password: 'Customer@123', role: 'customer' });
  console.log('Seed complete: 5 services, prices, 2 coupons, demo customer (customer@printhub.local / Customer@123)');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
