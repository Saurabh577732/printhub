const dns = require('dns');
const mongoose = require('mongoose');

// Some networks block the DNS lookup that mongodb+srv:// needs.
// Use public DNS servers for this lookup.
dns.setServers(['8.8.8.8', '1.1.1.1']);

module.exports = async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected:', mongoose.connection.host);
};