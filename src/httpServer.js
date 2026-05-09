const express = require('express');

const {
  API_AUTH_TOKEN,
  PORT = 3000,
} = process.env;

function authorize(req, res, next) {
  if (!API_AUTH_TOKEN) {
    return next();
  }

  const token = req.header('x-api-key') || req.query.api_key;
  if (token !== API_AUTH_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
}

function createHttpServer(db, getLatestPacket) {
  const app = express();

  app.get('/', (req, res) => {
    res.send('Edge AI Stroke Detection Backend is running!');
  });

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/latest', authorize, async (req, res) => {
    try {
      const latest = await getLatestPacket(db);
      if (!latest) {
        return res.status(404).json({ error: 'No latest reading available' });
      }
      return res.json(latest);
    } catch (error) {
      console.error('HTTP /latest error:', error.message || error);
      return res.status(500).json({ error: 'Unable to fetch latest reading' });
    }
  });

  app.listen(PORT, () => {
    console.info(`HTTP Gateway listening on port ${PORT}`);
  });
}

module.exports = {
  createHttpServer,
};