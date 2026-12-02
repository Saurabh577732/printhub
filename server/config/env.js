require('dotenv').config();
const required = ['MONGO_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error('Missing environment variables:', missing.join(', '));
  console.error('Copy .env.example to .env and fill the values.');
  process.exit(1);
}
module.exports = {
  isProd: process.env.NODE_ENV === 'production',
  port: process.env.PORT || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  accessMinutes: Number(process.env.ACCESS_TOKEN_MINUTES || 15),
  refreshDays: Number(process.env.REFRESH_TOKEN_DAYS || 7),
};
