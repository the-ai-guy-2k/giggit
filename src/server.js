/**
 * Giggit standalone server entry (scaffolding added by the repo split,
 * Dec 5, 2026). No Giggit logic lives here — it mounts the Giggit router
 * and serves the PWA, the same way the portal mounted it.
 *
 * Run:  npm ci && npm start        (PORT env, default 3000)
 * Data: first run seeds from data/giggit.json; live state lives in
 *       nebula_local/giggit.json (gitignored, never committed).
 */
const path = require('path');
const express = require('express');
const giggitRoutes = require('./routes/giggit');

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/', giggitRoutes);

app.get('/', (req, res) => res.redirect('/giggit/'));

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`Giggit listening on port ${PORT}`);
  console.log(`App: http://localhost:${PORT}/giggit/`);
});

function shutdown(signal) {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = server;
