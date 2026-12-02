const env = require('./config/env');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const connectDB = require('./config/db');
const { apiLimiter } = require('./middleware/rateLimit');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { purgeExpired } = require('./controllers/fileController');

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(morgan(env.isProd ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(mongoSanitize());           // strips $ and . keys (NoSQL injection)
app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api', require('./routes'));
// NOTE: there is intentionally no express.static for /uploads. Files are only served by /api/files/:id/download.
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  connectDB().then(() => {
    app.listen(env.port, () => console.log(`PrintHub API running on http://localhost:${env.port}`));
    const run = () => purgeExpired().then((n) => n && console.log(`Retention: removed ${n} expired file(s)`)).catch(console.error);
    run(); setInterval(run, 6 * 3600 * 1000);
  }).catch((e) => { console.error('Could not connect to MongoDB:', e.message); process.exit(1); });
}
module.exports = app;
