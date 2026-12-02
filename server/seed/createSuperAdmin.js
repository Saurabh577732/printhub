require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('../config/env');
const mongoose = require('mongoose');
const User = require('../models/User');
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = (process.env.SUPERADMIN_EMAIL || '').toLowerCase();
  if (!email || !process.env.SUPERADMIN_PASSWORD) { console.error('Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD in .env'); process.exit(1); }
  let u = await User.findOne({ email });
  if (u) { console.log('Super Admin already exists:', email); }
  else { u = await User.create({ name: process.env.SUPERADMIN_NAME || 'Super Admin', email, password: process.env.SUPERADMIN_PASSWORD, role: 'superadmin' }); console.log('Super Admin created:', email); }
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
